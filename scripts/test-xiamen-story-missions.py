#!/usr/bin/env python3
"""Xiamen diary: Mandarin default, canto unlock, required writing. Old stories unchanged."""
import os
import socket
import subprocess
import sys
import time
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOT_DIR = os.environ.get('KAKA_SHOT_DIR', '')


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(('127.0.0.1', 0))
        return int(sock.getsockname()[1])


def mock_speech(page, voices):
    page.add_init_script(
        """
        window.mockUtters = [];
        window.__voiceList = %s;
        window.SpeechSynthesisUtterance = class {
          constructor(text) { this.text = text; this.voice = null; this.lang = ''; this.rate = 1; }
          addEventListener() {}
        };
        Object.defineProperty(window, 'speechSynthesis', {
          configurable: true,
          value: {
            speaking: false,
            pending: false,
            paused: false,
            getVoices() { return window.__voiceList; },
            cancel() { this.speaking = false; this.pending = false; },
            resume() {},
            addEventListener() {},
            speak(u) {
              window.mockUtters.push(u);
              this.speaking = true;
              queueMicrotask(() => {
                u.onstart?.();
                u.onend?.();
                this.speaking = false;
              });
            }
          }
        });
        """ % voices
    )


def finish_warmup(page):
    page.wait_for_selector('#warmup:not(.hidden)')
    for _ in range(3):
        pics = page.locator('.warmup-picture:not(.is-matched):not(:disabled)')
        pics.first.click()
        words = page.locator('.warmup-word:not(.is-matched):not(:disabled)')
        matched = False
        count = words.count()
        for i in range(count):
            words.nth(i).click()
            page.wait_for_timeout(80)
            if page.locator('.warmup-picture.is-matched').count() >= (_ + 1):
                matched = True
                break
        if not matched:
            raise RuntimeError('warmup did not match')
    page.wait_for_selector('#reader:not(.hidden)', timeout=8000)


def fill_page(page, story_id, page_index):
    page.wait_for_function('() => { const b = document.querySelector(".word-choice"); return b && !b.disabled; }')
    words = page.evaluate(
        """([id, idx]) => {
          const story = window.FAMILY_STORIES.find(s => s.id === id);
          const page = story.pages[idx];
          return [...page.focusWords].sort((a,b) => page.sentence.indexOf(a) - page.sentence.indexOf(b));
        }""",
        [story_id, page_index],
    )
    for word in words:
        page.locator(f'#word-bank .word-choice:text-is("{word}")').click()
        page.wait_for_timeout(40)
    page.wait_for_function('() => !document.getElementById("submit-page").disabled')
    page.locator('#submit-page').click()
    page.wait_for_function('() => !document.getElementById("next-page").disabled')


def write_card_metrics(page):
    return page.evaluate(
        """() => {
          const img = document.getElementById('scene-image');
          const card = document.querySelector('.story-write-card');
          const grid = document.getElementById('story-write-board');
          const ir = img.getBoundingClientRect();
          const cr = card.getBoundingClientRect();
          const visible = Math.max(0, Math.min(cr.top, ir.bottom) - Math.max(ir.top, 0));
          return {
            visible: Math.round(visible),
            imageHeight: Math.round(ir.height),
            cardTop: Math.round(cr.top),
            cardHeight: Math.round(cr.height),
            grid: Math.round(grid.getBoundingClientRect().width)
          };
        }"""
    )


def shot(page, name, full_page=True):
    if not SHOT_DIR:
        return
    os.makedirs(SHOT_DIR, exist_ok=True)
    page.screenshot(path=os.path.join(SHOT_DIR, name), full_page=full_page)


def run(base):
    mandarin_voices = "[{lang:'zh-CN',name:'Tingting'},{lang:'zh-HK',name:'Sinji'}]"
    canto_only = "[{lang:'zh-HK',name:'Sinji'}]"
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, args=['--mute-audio'])

        page = browser.new_page(viewport={'width': 430, 'height': 932})
        mock_speech(page, mandarin_voices)
        page.goto(f'{base}/family-storybook.html?story=20261218-xiamen-family-trip-part1', wait_until='domcontentloaded')
        finish_warmup(page)
        page.wait_for_function('window.mockUtters && window.mockUtters.length > 0')
        last = page.evaluate('() => { const u = mockUtters.at(-1); return {text:u.text, lang:u.lang, voice:u.voice && u.voice.lang}; }')
        assert 'zh-CN' in (last['lang'] or '') or (last['voice'] or '').lower().startswith('zh-cn'), last
        assert page.locator('#story-lang-row').evaluate('el => el.classList.contains("hidden")')
        assert page.locator('#speak-sentence').inner_text() == '聽本頁'
        assert '普通話' not in page.locator('#audio-feedback').inner_text()
        assert '目前：' not in page.locator('#reader').inner_text()
        shot(page, '01-xiamen-mandarin-read.png')

        fill_page(page, '20261218-xiamen-family-trip-part1', 0)
        page.locator('#next-page').click()
        fill_page(page, '20261218-xiamen-family-trip-part1', 1)
        assert '寫「方便」' in page.locator('#next-page').inner_text()
        page.locator('#next-page').click()
        page.wait_for_selector('#story-write:not(.hidden)')
        assert page.locator('#story-continue-write').is_disabled()
        assert page.locator('#story-write-status').inner_text().startswith('先看筆順：「方」')
        assert page.locator('#lesson-spread').is_visible()
        assert page.locator('#scene-image').is_visible()
        page.wait_for_timeout(900)
        shot(page, '02-xiamen-write-demo.png')
        page.evaluate('() => window.KakaFamilyStoryWrite.completeCharForTest()')
        page.wait_for_function('() => document.getElementById("story-write-status").textContent.includes("便")')
        assert page.locator('#story-continue-write').is_disabled()
        page.wait_for_timeout(700)
        shot(page, '03-xiamen-write-blocked.png')
        page.locator('#story-write').click(position={'x': 12, 'y': 12}, force=True)
        assert page.locator('#story-write').evaluate('el => !el.classList.contains("hidden")')
        assert page.locator('#story-continue-write').is_disabled()
        page.evaluate('() => document.getElementById("back-chinese").click()')
        assert page.locator('#story-write').evaluate('el => !el.classList.contains("hidden")')
        assert page.locator('#story-continue-write').is_disabled()
        page.evaluate('() => window.KakaFamilyStoryWrite.completeWordForTest()')
        assert not page.locator('#story-continue-write').is_disabled()
        page.locator('#story-continue-write').click()
        page.wait_for_function('() => document.getElementById("page-count").textContent.includes("第 3")')

        page = browser.new_page(viewport={'width': 430, 'height': 932})
        mock_speech(page, canto_only)
        page.goto(f'{base}/family-storybook.html?story=20261218-xiamen-family-trip-part1', wait_until='domcontentloaded')
        finish_warmup(page)
        page.wait_for_timeout(200)
        feedback = page.locator('#audio-feedback').inner_text()
        assert '普通話聲線' in feedback
        assert '不會改用廣東話' in feedback
        langs = page.evaluate('() => mockUtters.map(u => u.lang)')
        assert all(not str(lang).lower().startswith('zh-hk') for lang in langs) or len(langs) == 0

        page = browser.new_page(viewport={'width': 430, 'height': 932})
        mock_speech(page, mandarin_voices)
        page.goto(f'{base}/family-storybook.html?story=central-christmas-family', wait_until='domcontentloaded')
        page.wait_for_selector('#reader:not(.hidden)')
        page.wait_for_function('window.mockUtters && window.mockUtters.length > 0')
        last = page.evaluate('() => { const u = mockUtters.at(-1); return {lang:u.lang, voice:u.voice && (u.voice.lang||"")}; }')
        assert 'zh-HK' in (last['lang'] or last['voice'] or ''), last
        assert page.locator('#story-lang-row').evaluate('el => el.classList.contains("hidden")')
        assert page.locator('#story-write').evaluate('el => el.classList.contains("hidden")')

        page = browser.new_page(viewport={'width': 430, 'height': 932})
        mock_speech(page, mandarin_voices)
        page.goto(f'{base}/family-storybook.html?story=20261219-xiamen-family-trip-part2', wait_until='domcontentloaded')
        finish_warmup(page)
        fill_page(page, '20261219-xiamen-family-trip-part2', 0)
        page.locator('#next-page').click()
        fill_page(page, '20261219-xiamen-family-trip-part2', 1)
        assert '寫「自拍」' in page.locator('#next-page').inner_text()
        page.locator('#next-page').click()
        page.wait_for_selector('#story-write:not(.hidden)')
        assert '自拍' in page.locator('.story-write-card h2').inner_text()
        page.evaluate('() => window.KakaFamilyStoryWrite.completeWordForTest()')
        page.locator('#story-continue-write').click()

        page.evaluate(
            """() => {
              const s = window.FAMILY_STORIES.find(x => x.id === '20261219-xiamen-family-trip-part2');
              for (let i = 2; i < s.pages.length; i++) {
                const st = {unlocked:true,solved:true,answers:s.pages[i].focusWords.slice(),wrote:true,trace:null};
              }
            }"""
        )
        # Jump to last page via internal state is fragile; instead complete remaining pages quickly.
        for idx in range(2, 8):
            page.wait_for_function('() => document.getElementById("page-count")')
            # unlock happens via speech mock onend
            fill_page(page, '20261219-xiamen-family-trip-part2', idx)
            label = page.locator('#next-page').inner_text()
            if '寫「' in label:
                page.locator('#next-page').click()
                page.wait_for_selector('#story-write:not(.hidden)')
                page.evaluate('() => window.KakaFamilyStoryWrite.completeWordForTest()')
                page.locator('#story-continue-write').click()
            else:
                page.locator('#next-page').click()
        page.wait_for_selector('#completion:not(.hidden)')
        skip = page.locator('.kaka-celebrate-skip')
        if skip.count() and skip.first.is_visible():
            skip.first.click()
        page.wait_for_selector('#canto-unlock-panel:not(.hidden)')
        page.wait_for_selector('#unlock-canto:not(.hidden)')
        assert '解鎖廣東話' in page.locator('#unlock-canto').inner_text()
        shot(page, '04-xiamen-unlock-canto.png')
        page.locator('#unlock-canto').click()
        assert page.locator('#listen-canto-now').is_visible()
        page.locator('#listen-canto-now').click()
        page.wait_for_selector('#warmup:not(.hidden), #reader:not(.hidden)')
        if page.locator('#warmup:not(.hidden)').count():
            finish_warmup(page)
        page.wait_for_selector('#story-lang-row:not(.hidden)')
        assert page.locator('#lang-cantonese').inner_text() == '聽廣東話'
        assert page.locator('#lang-cantonese').get_attribute('aria-pressed') == 'true'
        page.locator('#lang-cantonese').click()
        assert page.locator('#lang-cantonese').get_attribute('aria-pressed') == 'true'
        assert page.locator('#lang-mandarin').evaluate('el => el.classList.contains("hidden")')
        assert page.locator('#story-lang-badge').evaluate('el => el.classList.contains("hidden")')
        assert page.locator('#speak-sentence').inner_text() == '聽本頁'
        last = page.evaluate('() => { const u = mockUtters.at(-1); return {lang:u.lang, voice:u.voice && u.voice.lang}; }')
        assert 'zh-HK' in (last['lang'] or last['voice'] or ''), last

        overlay = browser.new_page(viewport={'width': 1180, 'height': 820})
        mock_speech(overlay, mandarin_voices)
        overlay.goto(f'{base}/family-storybook.html?story=20261218-xiamen-family-trip-part1', wait_until='domcontentloaded')
        finish_warmup(overlay)
        fill_page(overlay, '20261218-xiamen-family-trip-part1', 0)
        overlay.locator('#next-page').click()
        fill_page(overlay, '20261218-xiamen-family-trip-part1', 1)
        overlay.locator('#next-page').click()
        overlay.wait_for_selector('#story-write:not(.hidden)')
        overlay.wait_for_timeout(900)
        assert overlay.locator('#story-continue-write').is_disabled()
        assert overlay.locator('#lesson-spread').is_visible()
        assert overlay.locator('#scene-image').is_visible()
        overlay.locator('#story-write').click(position={'x': 12, 'y': 12}, force=True)
        overlay.evaluate('() => document.getElementById("back-chinese").click()')
        assert overlay.locator('#story-write').evaluate('el => !el.classList.contains("hidden")')
        assert overlay.locator('#story-continue-write').is_disabled()
        shot(overlay, '16-write-overlay-ipad-landscape.png', full_page=False)
        overlay.set_viewport_size({'width': 768, 'height': 1024})
        overlay.wait_for_timeout(400)
        shot(overlay, '17-write-overlay-ipad-portrait.png', full_page=False)
        overlay.close()

        phone = browser.new_page(viewport={'width': 390, 'height': 844})
        mock_speech(phone, mandarin_voices)
        phone.goto(f'{base}/family-storybook.html?story=20261218-xiamen-family-trip-part1', wait_until='domcontentloaded')
        finish_warmup(phone)
        fill_page(phone, '20261218-xiamen-family-trip-part1', 0)
        phone.locator('#next-page').click()
        fill_page(phone, '20261218-xiamen-family-trip-part1', 1)
        phone.locator('#next-page').click()
        phone.wait_for_selector('#story-write:not(.hidden)')
        phone.wait_for_timeout(700)
        p1 = write_card_metrics(phone)
        assert p1['grid'] >= 220, p1
        assert p1['visible'] >= 90, p1
        assert p1['visible'] >= p1['imageHeight'] * 0.45, p1
        shot(phone, '18-write-card-p1-phone.png', full_page=False)
        phone.close()

        phone2 = browser.new_page(viewport={'width': 390, 'height': 844})
        mock_speech(phone2, mandarin_voices)
        phone2.goto(f'{base}/family-storybook.html?story=20261219-xiamen-family-trip-part2', wait_until='domcontentloaded')
        finish_warmup(phone2)
        fill_page(phone2, '20261219-xiamen-family-trip-part2', 0)
        phone2.locator('#next-page').click()
        fill_page(phone2, '20261219-xiamen-family-trip-part2', 1)
        phone2.locator('#next-page').click()
        phone2.wait_for_selector('#story-write:not(.hidden)')
        phone2.wait_for_timeout(700)
        p2 = write_card_metrics(phone2)
        assert p2['grid'] >= 220, p2
        assert p2['visible'] >= 90, p2
        assert p2['visible'] >= p2['imageHeight'] * 0.45, p2
        shot(phone2, '19-write-card-p2-phone.png', full_page=False)
        phone2.close()
        browser.close()
        print(f'write-card peek px part1={p1} part2={p2}')
    print('test-xiamen-story-missions: ok')


if __name__ == '__main__':
    t0 = time.time()
    env_url = os.environ.get('KAKA_TEST_URL', '').rstrip('/')
    server = None
    if env_url:
        base = env_url
    else:
        port = free_port()
        server = subprocess.Popen(
            [sys.executable, '-m', 'http.server', str(port), '--bind', '127.0.0.1'],
            cwd=str(ROOT),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        base = f'http://127.0.0.1:{port}'
        time.sleep(0.3)
    try:
        run(base)
        print(f'done in {time.time()-t0:.1f}s')
    finally:
        if server:
            server.terminate()
            server.wait(timeout=5)
