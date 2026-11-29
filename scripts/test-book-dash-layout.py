#!/usr/bin/env python3
"""Exercise the Book Dash page, media controls and responsive frame silently."""
import os
from playwright.sync_api import sync_playwright

base = os.environ.get('KAKA_TEST_URL', 'http://127.0.0.1:5173').rstrip('/')
with sync_playwright() as p:
    browser = p.chromium.launch(headless=True, args=['--mute-audio'])
    for width, height in ((1210, 834), (834, 1210), (430, 932)):
        page = browser.new_page(viewport={'width': width, 'height': height}, has_touch=width < 600)
        page.goto(f'{base}/book-dash-demo.html', wait_until='networkidle')
        page.wait_for_selector('[data-book-image]')
        page.wait_for_function("document.querySelector('[data-book-image]').naturalWidth > 0")
        assert page.locator('[data-book-audio]').get_attribute('src')
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth + 2')
        assert page.locator('[data-progress]').inner_text() == '第 1 / 12 頁'
        page.locator('[data-play]').click()
        page.wait_for_function("document.querySelector('[data-book-audio]').currentTime > 0 || document.querySelector('[data-book-audio]').ended")
        page.locator('[data-word-overlay] .word').first.click()
        page.wait_for_function("document.querySelector('[data-book-audio]').readyState >= 1")
        page.locator('[data-next]').click()
        assert page.locator('[data-progress]').inner_text() == '第 2 / 12 頁'
        assert page.locator('[data-book-audio]').evaluate('audio => audio.paused')
        page.locator('[data-previous]').click()
        assert page.locator('[data-progress]').inner_text() == '第 1 / 12 頁'
        page.close()
        print(f'Book Dash browser PASS {width}x{height}: image, word audio, controls, no horizontal overflow')
    browser.close()
