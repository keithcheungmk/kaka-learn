import os
from playwright.sync_api import sync_playwright
base = os.environ.get("KAKA_PREVIEW_URL", "http://127.0.0.1:5174").rstrip("/")
with sync_playwright() as p:
 b=p.chromium.launch(headless=True,args=['--mute-audio'])
 for w,h in [(1210,834),(834,1210),(430,932)]:
  page=b.new_page(viewport={'width':w,'height':h});page.goto(f'{base}/book-scene-demo.html',wait_until='networkidle');ids=page.locator('#book-tabs button').evaluate_all('(xs)=>xs.map(x=>x.dataset.book)')
  for book in ids:
   page.locator(f'[data-book="{book}"]').click();page.wait_for_timeout(30)
   m=page.evaluate('({w:innerWidth,sw:document.documentElement.scrollWidth,h:innerHeight,sh:document.documentElement.scrollHeight})')
   assert m['sw'] <= m['w'] + 2 and (w <= 700 or m['sh'] <= m['h'] + 2), (w, book, m)
  print('CHECKED',w,len(ids),'books',flush=True);page.close()
 b.close()
