import os
from playwright.sync_api import sync_playwright
BASE = os.environ.get("KAKA_TEST_URL", "http://127.0.0.1:5173").rstrip("/")
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--mute-audio'])
 for w,h in [(1210,834),(834,1210),(430,932)]:
  page=b.new_page(viewport={'width':w,'height':h});page.goto(BASE + '/fire-rescue.html');page.locator('#profile-kaka').click();page.evaluate("KakaStorage.updateState({muted:true,fireRescueProgress:{selected:['一','二','三','十','人','大','小','口','日','月'],priority:[],rounds:{estate:{id:'keep',chars:['一','二','三','十','人','大','小','口','日','月'],index:1,missionVersion:0}}}})");page.reload();page.locator('#open-pool').click();page.locator('#mode-practice').click()
  for char in ['張','峻','浩']:page.get_by_role('button',name=char+'，即刻練',exact=True).click()
  page.evaluate("HanziWriter.create=(_,c)=>({cancelQuiz(){},animateCharacter({onComplete}){onComplete()},quiz(o){window.testQuiz=o}})");page.locator('#pool-practice').click()
  for char in ['張','峻','浩']:
   page.wait_for_function('(c) => document.querySelector("#write-title").textContent.includes(c)',arg=char);page.wait_for_timeout(80);page.wait_for_function('window.testQuiz');page.evaluate('testQuiz.onComplete()')
  assert page.locator('#practice-done').is_visible();assert page.evaluate('KakaStorage.loadState().fireRescueProgress.rounds.estate.index')==1;assert page.evaluate('KakaStorage.loadState().coinsTotal')==0
  page.locator('#practice-done-close').click();page.locator('.chapter-card').first.click();assert page.locator('#round-choice').is_visible();page.locator('#round-continue').click();assert page.evaluate('KakaStorage.loadState().fireRescueProgress.rounds.estate.index')==1
  print(w,h,'ordered practice, round preserved, no coin, continue passed');page.close()
 b.close()
