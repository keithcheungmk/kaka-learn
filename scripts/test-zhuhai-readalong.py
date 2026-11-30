import os
from playwright.sync_api import sync_playwright

base = os.environ.get('KAKA_PREVIEW_URL', 'http://127.0.0.1:5174').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio'])
    page = browser.new_page(viewport={'width': 1210, 'height': 834})
    page.add_init_script('''
      window.mockUtters=[];
      window.SpeechSynthesisUtterance=class { constructor(text){this.text=text} addEventListener(){} };
      Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{getVoices:()=>[{lang:'zh-HK',name:'Cantonese'}],cancel(){},resume(){},speak(u){window.mockUtters.push(u);u.onstart?.()}}});
    ''')
    page.goto(f'{base}/family-storybook.html?story=zhuhai-two-day', wait_until='networkidle')
    page.wait_for_function('window.mockUtters.length > 0')
    text = page.evaluate('mockUtters.at(-1).text')
    for word in ['卡卡', '珠海', '旅程']:
        position = text.index(word)
        page.evaluate("index => mockUtters.at(-1).onboundary({name:'word',charIndex:index})", position)
        actual = page.locator('#page-reading .reading-current').inner_text()
        assert actual == word, f'Expected {word!r}, highlighted {actual!r}'
    page.evaluate('mockUtters.at(-1).onend()')
    page.get_by_role('button', name='北京', exact=True).click()
    page.locator('#speak-task-sentence').click()
    page.evaluate("index => mockUtters.at(-1).onboundary({name:'word',charIndex:index})", text.index('珠海'))
    assert page.locator('#task-sentence .reading-current').count() == 0, 'A wrong answer must not be highlighted as the spoken word'
    page.evaluate('mockUtters.at(-1).onend()')
    page.locator('#reset-page').click()
    for i in range(8):
        info = page.evaluate('(i) => window.FAMILY_STORIES.find(s => s.id === "zhuhai-two-day").pages[i]', i)
        spans = page.locator('#page-reading > span').all_inner_texts()
        assert info['sentence'] not in spans, f'Page {i + 1}: sentence highlighted as a single word'
        for word in info['focusWords']:
            page.get_by_role('button', name=word, exact=True).click()
        page.locator('#submit-page').click()
        page.evaluate('mockUtters.at(-1).onend()')
        page.evaluate('mockUtters.at(-1).onend()')
        if i < 7:
            page.locator('#next-page').click()
            page.evaluate('mockUtters.at(-1).onend()')
    print('all eight Zhuhai pages, spoken words and wrong-answer highlighting passed')
    browser.close()
