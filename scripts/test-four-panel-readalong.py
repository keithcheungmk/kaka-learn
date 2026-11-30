import os
from playwright.sync_api import sync_playwright
base = os.environ.get('KAKA_PREVIEW_URL', 'http://127.0.0.1:5174').rstrip('/')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--mute-audio']);page=b.new_page(viewport={'width':1210,'height':834})
 page.goto(f'{base}/four-panel-story.html',wait_until='networkidle')
 page.evaluate("window.KakaSpeech.speakThen=(text,opts,next)=>{window.testOpts=opts;window.testText=text};window.KakaSpeech.speakTerm=()=>{};window.KakaSpeech.unlockSpeech=()=>{};")
 page.locator('[data-start="rainbow-umbrella"]').click();page.evaluate('window.KakaFourPanel.completeSortWarmupForTest()');page.locator('#btn-warmup-next').click();page.locator('#btn-listen-model').click()
 text=page.evaluate('window.testText'); idx=text.index('禧禧');assert idx>=0
 page.evaluate('(i)=>window.testOpts.onBoundary({name:"word",charIndex:i})',idx)
 assert page.locator('#listen-line .reading-current').inner_text()=='禧禧'
 print('four-panel readalong highlights the spoken character name')
 b.close()
