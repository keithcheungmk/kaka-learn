#!/usr/bin/env python3
"""Exercise persisted rescue events using silent, deterministic writing callbacks."""
import os
from playwright.sync_api import sync_playwright
BASE = os.environ.get('KAKA_TEST_URL', 'http://127.0.0.1:5173').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio'])
    for width, height in [(1210,834),(834,1210),(430,932)]:
        page = browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce')
        page.goto(BASE + '/fire-rescue.html')
        page.locator('#profile-kaka').click()
        page.evaluate('''() => KakaStorage.updateState({muted:true,fireRescueProgress:{selected:['一','二','三','十','人','大','小','口','日','月'],priority:[],rounds:{estate:{id:'test-pets',chars:['一','二','三','十','人','大','小','口','日','月'],index:1,missionVersion:2,events:[{after:2,kind:'pet',pet:'cat'},{after:3,kind:'door'},{after:4,kind:'pet',pet:'dog'}],pendingEvent:null}}}})''')
        page.reload(); page.locator('.chapter-card').first.click(); page.locator('#round-continue').click()
        page.evaluate('''() => {HanziWriter.create=(_,c)=>({cancelQuiz(){},animateCharacter({onComplete}){onComplete()},quiz(o){window.quizCallbacks=o}})}''')
        page.locator('.route-fire').wait_for(); page.locator('.route-fire').click(); page.wait_for_function('window.quizCallbacks'); page.evaluate('quizCallbacks.onComplete()')
        assert page.evaluate('KakaStorage.loadState().fireRescueProgress.rounds.estate.pendingEvent.pet') == 'cat'
        assert page.locator('#count').inner_text() == '2'
        page.reload(); page.locator('.chapter-card').first.click(); page.locator('#round-continue').click()
        assert page.locator('img.rescued-pet').get_attribute('alt') == '小貓'
        page.wait_for_function("document.querySelector('img.rescued-pet')?.naturalWidth > 0")
        page.wait_for_selector('img[alt="卡卡帶小貓去安全地方"]',timeout=7000)
        page.wait_for_function('KakaStorage.loadState().fireRescueProgress.rounds.estate.pendingEvent === null',timeout=7000)
        page.locator('.route-fire').wait_for(timeout=7000); page.locator('.route-fire').click()
        page.evaluate('''() => {HanziWriter.create=(_,c)=>({cancelQuiz(){},animateCharacter({onComplete}){onComplete()},quiz(o){window.quizCallbacks=o}});document.querySelector('#guide').click()}''')
        page.wait_for_function('window.quizCallbacks');page.evaluate('quizCallbacks.onComplete()')
        page.get_by_role('button',name='一齊打開障礙門').wait_for(timeout=7000)
        assert page.locator('#count').inner_text() == '3'
        assert '擋住' in page.locator('#tip-text').inner_text()
        page.get_by_role('button',name='一齊打開障礙門').click()
        page.wait_for_function('KakaStorage.loadState().fireRescueProgress.rounds.estate.pendingEvent === null',timeout=7000)
        assert page.evaluate('KakaStorage.loadState().coinsTotal') == 0
        print(f'{width}x{height}: pending pet resume, reveal, door and reward isolation passed',flush=True)
        page.close()
    browser.close()
