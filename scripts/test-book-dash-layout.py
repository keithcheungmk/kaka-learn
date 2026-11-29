#!/usr/bin/env python3
"""Exercise the Book Dash page, media controls and responsive frame silently."""
import os
from playwright.sync_api import sync_playwright

base = os.environ.get('KAKA_TEST_URL', 'http://127.0.0.1:5173').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio'])
    for width, height in ((1210, 834), (834, 1210), (430, 932)):
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 600)
        page.goto(f'{base}/index.html', wait_until='networkidle')
        page.locator('#btn-profile-kaka').click()
        page.locator('#btn-start-english').click()
        page.locator('#btn-english-story').click()
        page.wait_for_selector("#screen-story-series.active [data-series-id='book-dash-its-my-birthday']")
        page.locator("#screen-story-series.active [data-series-id='book-dash-its-my-birthday']").click()
        page.wait_for_selector('[data-book-image]')
        page.go_back(wait_until='networkidle')
        page.wait_for_selector("#screen-story-series.active [data-series-id='book-dash-its-my-birthday']")
        page.goto(f'{base}/book-dash-demo.html', wait_until='networkidle')
        page.wait_for_selector('[data-book-image]')
        page.wait_for_function("document.querySelector('[data-book-image]').naturalWidth > 0")
        assert page.locator('[data-book-audio]').get_attribute('src')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
        assert page.locator('[data-progress]').inner_text() == '第 1 / 12 頁'
        page.locator('[data-play]').click()
        page.wait_for_function("document.querySelector('[data-book-audio]').currentTime > 0 || document.querySelector('[data-book-audio]').ended")
        page.locator('[data-book-audio]').evaluate('audio => audio.pause()')
        word_index, target = page.evaluate("""() => {
            const index = window.KAKA_BOOK_DASH.pages[0].words.findIndex(word => word.startMs > 0);
            return [index, window.KAKA_BOOK_DASH.pages[0].words[index].startMs / 1000];
        }""")
        page.locator('[data-word-overlay] .word').nth(word_index).click()
        page.wait_for_function("""target => {
            const audio = document.querySelector('[data-book-audio]');
            return !audio.paused && Math.abs(audio.currentTime - target) < 0.5;
        }""", arg=target)
        page.locator('[data-next]').click()
        assert page.locator('[data-progress]').inner_text() == '第 2 / 12 頁'
        assert page.locator('[data-book-audio]').evaluate('audio => audio.paused')
        page.locator('[data-previous]').click()
        assert page.locator('[data-progress]').inner_text() == '第 1 / 12 頁'
        page.close()
        print(f'Book Dash browser PASS {width}x{height}: image, word audio, controls, no horizontal overflow')
    browser.close()
