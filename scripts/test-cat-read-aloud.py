import os
from playwright.sync_api import sync_playwright
BASE=os.environ.get('KAKA_TEST_BASE','http://127.0.0.1:18767').rstrip('/')+'/'
MOCK='''
window.mockStops=0; window.mockRevoked=[]; window.mockAudioPlays=0; window.mockMode='normal';
Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:()=>window.mockMode==='deny'?Promise.reject(new DOMException('denied','NotAllowedError')):window.mockMode==='deferred'?new Promise(resolve=>window.resolveMic=()=>resolve(window.mockStream())):Promise.resolve(window.mockStream())}});
window.mockStream=()=>({getTracks:()=>[{stop:()=>window.mockStops++}]});
window.MediaRecorder=class {constructor(stream){this.state='inactive';this.mimeType='audio/webm';} start(){this.state='recording'} stop(){this.state='inactive';setTimeout(()=>{this.ondataavailable?.({data:new Blob(window.mockMode==='empty'?[]:['valid'],{type:'audio/webm'})});this.onstop?.()},20)}};
const originalRevoke=URL.revokeObjectURL.bind(URL);URL.revokeObjectURL=(s)=>{mockRevoked.push(s);originalRevoke(s)};
window.Audio=function(src){return {src,preload:'',pause(){},currentTime:0,play(){mockAudioPlays++;return Promise.resolve()}}};
'''
with sync_playwright() as p:
 b=p.chromium.launch(args=['--mute-audio'])
 for width,height in [(834,1210),(1210,834),(430,932)]:
  page=b.new_page(viewport={'width':width,'height':height},has_touch=True);page.add_init_script(MOCK);page.goto(BASE+'book-dash-catch-that-cat.html',wait_until='domcontentloaded')
  assert page.locator('[data-next]').is_disabled(); frame=page.locator('.frame');box=frame.bounding_box();assert box
  page.mouse.move(box['x']+box['width']*.8,box['y']+box['height']*.5);page.mouse.down();page.mouse.move(box['x']+box['width']*.2,box['y']+box['height']*.5);page.mouse.up();assert '1 /' in page.locator('[data-progress]').inner_text()
  page.locator('[data-record-start]').click();assert page.locator('[data-record-stop]').is_enabled();page.locator('[data-record-stop]').click();page.wait_for_function('!document.querySelector("[data-record-play]").disabled');assert page.evaluate('mockStops')==1
  page.locator('[data-record-play]').click();assert page.evaluate('mockAudioPlays')>=1;assert page.locator('[data-next]').is_enabled();page.locator('[data-next]').click();assert '2 /' in page.locator('[data-progress]').inner_text() and page.locator('[data-next]').is_disabled();assert page.evaluate('mockRevoked.length')==1
  page.evaluate("mockMode='deferred'");page.locator('[data-record-start]').click();page.locator('[data-previous]').click();page.evaluate('resolveMic()');page.wait_for_timeout(50);assert page.evaluate('mockStops')==2
  page.evaluate("mockMode='deny'");page.locator('[data-record-start]').click();page.wait_for_selector('[data-record-parent]:not([hidden])');assert page.locator('[data-next]').is_disabled();parent=page.locator('[data-record-parent]');parent.locator('summary').click();btn=page.locator('[data-record-bypass]');btn.dispatch_event('pointerdown',{'pointerType':'touch'});page.wait_for_timeout(200);btn.dispatch_event('pointerup',{'pointerType':'touch'});assert page.locator('[data-next]').is_disabled();btn.dispatch_event('pointerdown',{'pointerType':'touch'});page.wait_for_timeout(2100);btn.dispatch_event('pointerup',{'pointerType':'touch'});assert page.locator('[data-next]').is_enabled();assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
  print('PASS Cat recording, swipe gate, cleanup, denied parent assist',width,height,flush=True);page.close()
 page=b.new_page();page.add_init_script(MOCK);page.goto(BASE+'book-dash-catch-that-cat.html',wait_until='domcontentloaded');page.evaluate("mockMode='empty'");page.locator('[data-record-start]').click();page.locator('[data-record-stop]').click();page.wait_for_selector('[data-record-parent]:not([hidden])');assert page.locator('[data-next]').is_disabled();assert page.locator('[data-record-play]').is_disabled();page.evaluate("mockMode='normal'");page.locator('[data-record-start]').click();page.evaluate("dispatchEvent(new Event('pagehide'))");assert page.evaluate('mockStops')==2;print('PASS empty recording and page-exit microphone cleanup',flush=True);page.close()
 for slug in ['egg','who-is-our-friend','hippo-wants-to-dance']:
  page=b.new_page();page.add_init_script(MOCK);page.goto(BASE+'book-dash-'+slug+'.html',wait_until='domcontentloaded');assert page.locator('[data-recording]').count()==0;assert page.locator('[data-next]').is_enabled();page.locator('[data-next]').click();assert '2 /' in page.locator('[data-progress]').inner_text();assert page.evaluate('mockStops')==0;print('PASS unaffected',slug,flush=True);page.close()
 page=b.new_page();page.add_init_script(MOCK+"\nwindow.MediaRecorder=undefined;");page.goto(BASE+'book-dash-catch-that-cat.html',wait_until='domcontentloaded');page.locator('[data-record-start]').click();assert page.locator('[data-record-parent]').is_visible();assert page.locator('[data-next]').is_disabled();assert page.evaluate('mockStops')==0;print('PASS unsupported recording parent assistance',flush=True);page.close()
 b.close()
