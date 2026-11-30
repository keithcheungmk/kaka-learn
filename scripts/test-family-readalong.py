import os
from playwright.sync_api import sync_playwright

base = os.environ.get('KAKA_PREVIEW_URL', 'http://127.0.0.1:5174').rstrip('/')
with sync_playwright() as p:
 browser=p.chromium.launch(headless=True,args=['--mute-audio'])
 page=browser.new_page(viewport={'width':1210,'height':834})
 page.add_init_script('''
 window.mockUtters=[];
 window.SpeechSynthesisUtterance=class { constructor(text){this.text=text} addEventListener(){} };
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'zh-HK',name:'Cantonese'}],cancel(){},resume(){},speak(u){window.mockUtters.push(u);u.onstart?.()}}});
 ''')
 page.goto(f'{base}/family-storybook.html',wait_until='networkidle')
 page.locator('[data-story="central-christmas-family"]').click()
 page.wait_for_function('window.mockUtters.length > 0')
 assert page.evaluate('mockUtters.at(-1).text').startswith('耀叔叔和蛙蛙來到海之戀')
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:8})")
 assert page.locator('#page-reading .reading-current').inner_text()=='海之戀'
 assert page.locator('#task-sentence .reading-current').get_attribute('data-slot') == '0'
 assert '海之戀' not in page.locator('#task-sentence').inner_text()
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:0})")
 assert page.locator('#page-reading .reading-current').inner_text()=='耀叔叔'
 assert page.locator('#task-sentence .reading-current').inner_text()=='耀叔叔'
 page.evaluate("window.oldUtter = mockUtters.at(-1); mockUtters.at(-1).onend()")
 assert page.locator('#page-reading .reading-current').count()==0
 assert not page.locator('#submit-page').is_enabled()
 page.locator('#speak-task-sentence').click()
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:8})")
 assert page.locator('#task-sentence .reading-current').get_attribute('data-slot') == '0'
 page.evaluate("mockUtters.at(-1).onend()")
 for word in ['海之戀','出發']:
  page.get_by_role('button', name=word, exact=True).last.click()
 page.locator('#submit-page').click()
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:8})")
 assert page.locator('#task-sentence .reading-current').inner_text() == '海之戀'
 page.evaluate("mockUtters.at(-1).onend()")
 page.evaluate("mockUtters.at(-1).onend()")
 page.locator('#next-page').click()
 assert '大家坐着' in page.evaluate('mockUtters.at(-1).text')
 page.evaluate("oldUtter.onboundary({name:'word',charIndex:8})")
 assert page.locator('#page-reading .reading-current').count()==0
 page.evaluate("mockUtters.at(-1).onboundary({name:'word',charIndex:0})")
 assert page.locator('#page-reading .reading-current').inner_text() == '大家'
 page.locator('#speak-sentence').click()
 assert page.locator('#page-reading .reading-current').count()==0
 print('autoplay, word timing event, dialogue text, unlock and next page passed')
 browser.close()
