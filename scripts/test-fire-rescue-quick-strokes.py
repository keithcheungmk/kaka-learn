import os
from playwright.sync_api import sync_playwright
BASE = os.environ.get("KAKA_TEST_URL", "http://127.0.0.1:5173").rstrip("/")
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--mute-audio']);page=b.new_page(viewport={'width':1210,'height':834});page.goto(BASE + '/fire-rescue.html');page.locator('#profile-kaka').click();page.evaluate('KakaStorage.updateState({muted:true})');page.locator('#open-pool').click();page.locator('#mode-practice').click()
 for char in ['張','峻','浩']:page.get_by_role('button',name=char+'，即刻練',exact=True).click()
 page.locator('#pool-practice').click()
 for char in ['張','峻','浩']:
  page.wait_for_function('(c)=>document.querySelector("#write-title").textContent.includes(c)',arg=char);page.wait_for_timeout(400);page.wait_for_function("document.querySelector('#status').textContent.includes('跟住筆畫')",timeout=30000)
  layout=page.evaluate('''(c) => {let b=document.querySelector('#board').getBoundingClientRect(),t=HanziWriter.getScalingTransform(Math.floor(b.width),Math.floor(b.width),12);return {x:b.x,y:b.y,w:b.width,t,medians:KAKA_FAMILY_NAME_CHARS[c].medians}}''',char)
  for stroke in layout['medians']:
   pts=[(layout['x']+layout['t']['x']+x*layout['t']['scale'],layout['y']+layout['w']-layout['t']['y']-y*layout['t']['scale']) for x,y in stroke];page.mouse.move(*pts[0]);page.mouse.down()
   for pt in pts[1:]:page.mouse.move(*pt,steps=4)
   page.mouse.up()
 page.wait_for_selector('#practice-done:not([hidden])',timeout=15000);print('張峻浩: all real traces completed in order; coins:',page.evaluate('KakaStorage.loadState().coinsTotal'));b.close()
