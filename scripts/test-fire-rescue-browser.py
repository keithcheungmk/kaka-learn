#!/usr/bin/env python3
"""Exercise the rescue page with actual handwriting at family viewport sizes."""
import os
from playwright.sync_api import sync_playwright

URL = os.environ.get('KAKA_TEST_URL', 'http://127.0.0.1:5173')
SIZES = [(1210, 834), (834, 1210), (430, 932)]

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    for width, height in SIZES:
        context = browser.new_context(viewport={'width': width, 'height': height}, is_mobile=True, has_touch=True, reduced_motion='reduce')
        context.add_init_script('Math.random = () => 0.999999')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(URL + '/fire-rescue.html', wait_until='load')
        page.locator('#profile-heihei').click()
        page.evaluate('KakaStorage.updateState({muted:true})')
        assert page.locator('.chapter-card').count() == 6
        page.locator('#open-pool').click()
        assert page.locator('#pool-save').is_enabled()
        page.locator('#mode-priority').click()
        page.get_by_role('button', name='一，重點字').click()
        page.locator('#pool-save').click()
        page.locator('.chapter-card').first.click()
        fire = page.locator('.route-fire')
        fire.wait_for(timeout=12000)
        assert fire.get_attribute('aria-label') == '寫一，撲熄火堆'
        fire.click()
        page.wait_for_timeout(400)
        page.wait_for_function("document.querySelector('#status').textContent.includes('跟住筆畫')", timeout=20000)
        layout = page.evaluate('''() => {
          const board=document.querySelector('#board').getBoundingClientRect();
          const card=document.querySelector('.write-card').getBoundingClientRect();
          const t=HanziWriter.getScalingTransform(Math.floor(board.width),Math.floor(board.width),12);
          return { board:{x:board.x,y:board.y,w:board.width}, card:{x:card.x,y:card.y,right:card.right,bottom:card.bottom},
            t, medians:KAKA_HANZI_WRITE_CHARS['一'].medians };
        }''')
        assert layout['card']['x'] >= -1 and layout['card']['right'] <= width + 1, layout
        assert layout['card']['y'] >= -1 and layout['card']['bottom'] <= height + 1, layout
        assert layout['board']['w'] >= 180, layout
        for stroke in layout['medians']:
            points = [(layout['board']['x'] + layout['t']['x'] + x * layout['t']['scale'],
                       layout['board']['y'] + layout['board']['w'] - layout['t']['y'] - y * layout['t']['scale']) for x, y in stroke]
            page.mouse.move(*points[0]); page.mouse.down()
            for point in points[1:]: page.mouse.move(*point, steps=4)
            page.mouse.up()
        page.wait_for_function("document.querySelector('#count').textContent==='1'", timeout=15000)
        assert page.evaluate("KakaStorage.loadState().fireRescueProgress.rounds.estate.index") == 1
        page.reload()
        assert page.locator('#pool-summary').inner_text().endswith('重點 1 個')
        page.locator('.chapter-card').first.click()
        page.locator('#round-continue').click()
        assert page.locator('#count').inner_text() == '1'
        assert not errors, errors
        print(f'fire rescue {width}x{height}: actual stroke, board fit, priority and resume passed', flush=True)
        context.close()
    browser.close()
