import os
from playwright.sync_api import sync_playwright
BASE = os.environ.get("KAKA_TEST_BASE", "http://127.0.0.1:18767").rstrip("/")
BOOKS={'egg':14,'who-is-our-friend':14,'catch-that-cat':12,'hippo-wants-to-dance':12}
with sync_playwright() as p:
 b=p.chromium.launch(args=['--mute-audio'])
 for w,h in [(834,1210),(1210,834),(430,932)]:
  for slug,n in BOOKS.items():
   page=b.new_page(viewport={'width':w,'height':h}); errors=[]
   page.on('pageerror',lambda e: errors.append(str(e)))
   page.goto(f'{BASE}/book-dash-{slug}.html',wait_until='load')
   assert page.evaluate('window.KAKA_BOOK_DASH.pages.length')==n,(slug,'count')
   assert page.locator('[data-book-image]').evaluate('(e)=>e.complete && e.naturalWidth>0'),(slug,'img')
   assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),(slug,'overflow')
   page.wait_for_function('document.querySelector("[data-book-audio]").readyState>=1')
   words=page.locator('.word'); ix=min(3,words.count()-1);target=page.evaluate('(i)=>window.KAKA_BOOK_DASH.pages[0].words[i].startMs/1000',ix)
   words.nth(ix).click(force=True);page.wait_for_timeout(350)
   playing=page.locator('[data-book-audio]').evaluate('(a)=>({time:a.currentTime,paused:a.paused,error:a.error && a.error.message})')
   assert not playing['paused'] and target-.15<=playing['time']<target+2,(slug,'seek',target,playing)
   page.locator('[data-next]').click(); assert '2 /' in page.locator('[data-progress]').inner_text(); assert page.locator('[data-book-audio]').evaluate('(a)=>a.paused')
   assert not errors,(slug,errors)
   print('PASS',slug,w,h,'seek',round(target,2),flush=True);page.close()
 b.close()
