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
        page.evaluate('''() => KakaStorage.updateState({muted:true,fireRescueProgress:{selected:['一','二','三','十','人','大','小','口','日','月'],priority:[],rounds:{estate:{id:'test-pets',chars:['一','二','三','十','人','大','小','口','日','月'],index:1,missionVersion:2,events:[{after:2,kind:'pet',pet:'cat',rescuer:'kaka'},{after:3,kind:'door'},{after:4,kind:'pet',pet:'dog'}],pendingEvent:null}}}})''')
        page.reload(); page.locator('.chapter-card').first.click(); page.locator('#round-continue').click()
        page.evaluate('''() => {HanziWriter.create=(_,c)=>({cancelQuiz(){},animateCharacter({onComplete}){onComplete()},quiz(o){window.quizCallbacks=o}})}''')
        page.locator('.route-fire').wait_for(); page.locator('.route-fire').click(); page.wait_for_function('window.quizCallbacks'); page.evaluate('quizCallbacks.onComplete()')
        assert page.evaluate('KakaStorage.loadState().fireRescueProgress.rounds.estate.pendingEvent.pet') == 'cat'
        assert page.locator('#count').inner_text() == '2'
        page.reload(); page.locator('.chapter-card').first.click(); page.locator('#round-continue').click()
        assert page.locator('img.rescued-pet').get_attribute('alt') == '小貓'
        page.wait_for_function("document.querySelector('img.rescued-pet')?.naturalWidth > 0")
        rescue_btn = page.get_by_role('button', name='救小貓')
        assert rescue_btn.is_visible()
        assert '撳一下' in page.locator('#tip-text').inner_text()
        rescue_btn.click()
        page.wait_for_selector('img[alt="卡卡帶小貓去安全地方"]',timeout=7000)
        page.wait_for_function('KakaStorage.loadState().fireRescueProgress.rounds.estate.pendingEvent === null',timeout=8000)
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

CHAPTERS = ['estate', 'factory', 'office', 'school', 'restaurant']
CHARS = ['一','二','三','十','人','大','小','口','日','月']
EVENTS = [{'after': 2, 'kind': 'pet', 'pet': 'cat'}, {'after': 3, 'kind': 'door'}, {'after': 4, 'kind': 'pet', 'pet': 'dog'}]

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio'])
    for i, chapter in enumerate(CHAPTERS):
        page = browser.new_page(viewport={'width': 1210, 'height': 834}, reduced_motion='no-preference')
        page.goto(BASE + '/fire-rescue.html')
        page.locator('#profile-kaka').click()
        page.evaluate('''({chars}) => KakaStorage.updateState({muted:true,fireRescueProgress:{selected:chars,priority:[],rounds:{}}})''', {'chars': CHARS})
        page.reload()
        page.locator('.chapter-card').nth(i).click()
        round_data = page.evaluate('(id) => KakaStorage.loadState().fireRescueProgress.rounds[id]', chapter)
        assert round_data['missionVersion'] == 2
        assert len([e for e in round_data['events'] if e['kind'] == 'pet']) == 2
        assert len([e for e in round_data['events'] if e['kind'] == 'door']) == 1
        assert len({e['after'] for e in round_data['events']}) == 3
        events = [dict(e) for e in EVENTS]
        events[0]['rescuer'] = 'heihei' if i % 2 else 'kaka'
        hero = '禧禧' if i % 2 else '卡卡'
        seeded = {'id':'resume-test','chars':CHARS,'index':2,'missionVersion':2,'events':events,'pendingEvent':events[0]}
        page.evaluate('''({id, round}) => {const p=KakaStorage.loadState().fireRescueProgress;p.rounds[id]=round;KakaStorage.updateState({fireRescueProgress:p})}''', {'id':chapter, 'round':seeded})
        page.reload()
        page.locator('.chapter-card').nth(i).click()
        page.locator('#round-continue').click()
        rescue_btn = page.get_by_role('button', name='救小貓')
        rescue_btn.wait_for(timeout=5000)
        rescue_btn.click()
        carried = page.locator(f'img[alt="{hero}帶小貓去安全地方"]')
        carried.wait_for(timeout=8000)
        page.wait_for_function('(name) => [...document.images].some(i => i.alt === name && i.naturalWidth > 0)', arg=f'{hero}帶小貓去安全地方', timeout=7000)
        assert carried.evaluate('(e) => getComputedStyle(e).animationDuration') == '3.5s'
        if chapter != 'estate':
            assert f'chapter-{chapter}.webp' in page.locator('#scene').evaluate('(e) => e.style.backgroundImage')
        page.wait_for_timeout(2600)
        if chapter == 'office' and os.environ.get('KAKA_TEST_SCREENSHOT'):
            page.screenshot(path=os.environ['KAKA_TEST_SCREENSHOT'])
        assert carried.is_visible()
        assert page.evaluate('(id) => KakaStorage.loadState().fireRescueProgress.rounds[id].pendingEvent.pet', chapter) == 'cat'
        page.wait_for_function('(id) => KakaStorage.loadState().fireRescueProgress.rounds[id].pendingEvent === null', arg=chapter, timeout=8000)
        seeded.update(index=3, pendingEvent=events[1])
        page.evaluate('''({id, round}) => {const p=KakaStorage.loadState().fireRescueProgress;p.rounds[id]=round;KakaStorage.updateState({fireRescueProgress:p})}''', {'id':chapter, 'round':seeded})
        page.reload()
        page.locator('.chapter-card').nth(i).click()
        page.locator('#round-continue').click()
        page.get_by_role('button', name='一齊打開障礙門').click()
        page.wait_for_function('(id) => KakaStorage.loadState().fireRescueProgress.rounds[id].pendingEvent === null', arg=chapter, timeout=6000)
        assert page.evaluate('KakaStorage.loadState().coinsTotal') == 0
        print(f'{chapter}: new round, resumed pet and door, longer carry passed', flush=True)
        page.close()
    browser.close()

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio'])
    for width, height in [(1210,834),(834,1210),(430,932)]:
        page = browser.new_page(viewport={'width':width,'height':height}, reduced_motion='reduce')
        page.goto(BASE + '/fire-rescue.html')
        page.locator('#profile-kaka').click()
        page.evaluate('''() => {let c=['一','二','三','十','人','大','小','口','日','月'],e=[{after:2,kind:'pet',pet:'calf',rescuer:'heihei'},{after:5,kind:'door'},{after:8,kind:'pet',pet:'lamb',rescuer:'kaka'}];KakaStorage.updateState({muted:true,fireRescueProgress:{selected:c,priority:[],rounds:{farm:{id:'farm-browser',chars:c,index:4,missionVersion:2,events:e,pendingEvent:null}}}})}''')
        page.reload(); page.locator('.chapter-card').nth(5).click(); page.locator('#round-continue').click()
        assert '轉左' in page.locator('#turn').inner_text()
        assert 'farm-entry.webp' in page.locator('#scene').evaluate('(e) => e.style.backgroundImage')
        page.locator('#turn').click(); page.locator('.route-fire').wait_for(timeout=7000)
        assert 'farm-barn.webp' in page.locator('#scene').evaluate('(e) => e.style.backgroundImage')
        page.evaluate('''() => {let p=KakaStorage.loadState().fireRescueProgress;p.rounds.farm.index=8;KakaStorage.updateState({fireRescueProgress:p})}''')
        page.reload(); page.locator('.chapter-card').nth(5).click(); page.locator('#round-continue').click()
        assert '轉右' in page.locator('#turn').inner_text()
        page.locator('#turn').click(); page.locator('.route-fire').wait_for(timeout=7000)
        assert 'farm-pasture.webp' in page.locator('#scene').evaluate('(e) => e.style.backgroundImage')
        page.evaluate('''() => {let p=KakaStorage.loadState().fireRescueProgress;p.rounds.farm.index=2;p.rounds.farm.pendingEvent=p.rounds.farm.events[0];KakaStorage.updateState({fireRescueProgress:p})}''')
        page.reload(); page.locator('.chapter-card').nth(5).click(); page.locator('#round-continue').click()
        farm_rescue = page.get_by_role('button', name='救小牛')
        farm_rescue.wait_for(timeout=5000)
        farm_rescue.click()
        page.locator('img[alt="禧禧帶小牛去安全地方"]').wait_for(timeout=8000)
        page.wait_for_function("[...document.images].some(i => i.alt === '禧禧帶小牛去安全地方' && i.naturalWidth > 0)")
        if os.environ.get('KAKA_FARM_SCREENSHOT') and width==430:
            page.screenshot(path=os.environ['KAKA_FARM_SCREENSHOT'])
        assert page.evaluate("KakaStorage.loadState().fireRescueProgress.rounds.farm.pendingEvent.rescuer") == 'heihei'
        page.wait_for_function("KakaStorage.loadState().fireRescueProgress.rounds.farm.pendingEvent === null",timeout=8000)
        print(f'farm {width}x{height}: left and right turns, scene and resumed calf passed',flush=True)
        page.close()
    browser.close()
