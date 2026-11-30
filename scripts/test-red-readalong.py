import os
from playwright.sync_api import sync_playwright
base = os.environ.get('KAKA_PREVIEW_URL', 'http://127.0.0.1:5174').rstrip('/')
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--mute-audio']); page=b.new_page(viewport={'width':1210,'height':834})
 page.add_init_script('''window.mockUtters=[];window.SpeechSynthesisUtterance=class{constructor(text){this.text=text}addEventListener(){}};Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{speaking:true,pending:false,paused:false,getVoices:()=>[{lang:'zh-HK',name:'Cantonese'}],cancel(){},resume(){},pause(){},speak(u){mockUtters.push(u);u.onstart?.()}}});''')
 page.goto(f'{base}/book-scene-demo.html',wait_until='networkidle')
 page.wait_for_function('window.mockUtters.length > 0');assert page.locator('#scene-reading').is_visible()
 page.evaluate('window.firstUtter = mockUtters.at(-1)')
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:0})")
 assert page.locator('#scene-reading .reading-current').count()==1
 assert page.locator('#word-bank .answer-slot.reading-current').count()==1
 page.locator('.word-card[data-word="爸爸"]').click()
 page.locator('.answer-slot[data-slot="0"]').click()
 assert page.locator('.answer-slot[data-slot="0"]').inner_text() == '爸爸'
 page.locator('.word-card[data-word="媽媽"]').click()
 page.locator('.answer-slot[data-slot="1"]').click()
 assert '另一頁' in page.locator('#scene-feedback').inner_text()
 page.evaluate("() => { window.KakaStarFx.flyStar=(a,b,c,done)=>{queueMicrotask(done);return Promise.resolve()}; }")
 for word, slot in [('一個橙', 1), ('媽媽', 2), ('一個蘋果', 3)]:
  page.locator(f'.word-card[data-word="{word}"]').click()
  page.locator(f'.answer-slot[data-slot="{slot}"]').click()
 page.wait_for_function("mockUtters.at(-1)?.text.includes('爸爸一個橙。媽媽一個蘋果。') && mockUtters.at(-1)?.text.length > 15")
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:0})")
 assert page.locator('#scene-reading .reading-current').inner_text() == '爸爸'
 assert page.locator('#word-bank .answer-slot.reading-current').get_attribute('data-slot') == '0'
 page.evaluate("mockUtters.at(-1).onend()")
 page.wait_for_function("document.querySelector('#scene-progress').textContent.includes('第 2 / 3')")
 page.locator('[data-book="rb_yishuhua"]').click();page.wait_for_timeout(400)
 assert page.locator('#scene-reading').inner_text()=='我做三朵、四朵花，我做五朵、六朵花，'
 page.evaluate("firstUtter.onboundary({name:'word',charIndex:0})")
 assert page.locator('#scene-reading .reading-current').count()==0
 page.locator('#scene-preview-next').click();page.wait_for_timeout(300)
 assert page.locator('#scene-reading').inner_text()=='我做七朵、八朵花，一束花兒做好了。'
 page.locator('[data-book="rb_xiaoming"]').click();page.wait_for_timeout(300)
 assert page.locator('#scene-reading').inner_text().startswith('爸爸送小明一個氣球')
 print('verified and preview pages auto-read and highlight, navigation passed',flush=True);b.close()
