#!/usr/bin/env python3
"""靜音 Playwright：換頭魔術箱 Phase 2（onset-rime／先聽唔睇／假字／收藏架）。"""
from __future__ import annotations

import http.server
import socketserver
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
VIEWPORTS = [
    ("iPad Pro 11 portrait", {"width": 834, "height": 1210, "device_scale_factor": 2, "is_mobile": True, "has_touch": True}),
    ("iPad Pro 11 landscape", {"width": 1210, "height": 834, "device_scale_factor": 2, "is_mobile": True, "has_touch": True}),
    ("iPhone 16 Pro Max", {"width": 430, "height": 932, "device_scale_factor": 3, "is_mobile": True, "has_touch": True}),
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def log_message(self, format, *args):  # noqa: A003
        pass


def start_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    httpd.allow_reuse_address = True
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def assert_no_overflow(page, label):
    metrics = page.evaluate(
        """() => {
          const el = document.documentElement;
          return {
            scrollWidth: el.scrollWidth,
            clientWidth: el.clientWidth,
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight,
          };
        }"""
    )
    overflow_x = metrics["scrollWidth"] - metrics["clientWidth"]
    assert overflow_x <= 2, f"{label}: horizontal overflow {overflow_x}px ({metrics})"


def open_magic(page, base):
    page.goto(f"{base}/phonics-rescue.html?mode=magic", wait_until="domcontentloaded")
    # Profile if needed
    overlay = page.locator("#profile-overlay")
    if overlay.count() and overlay.is_visible():
        page.click("#profile-kaka")
        page.wait_for_timeout(120)
    # mode=magic 只喺已有 profile 時自動開；否則撳入口
    if page.locator("#magic-overlay[hidden]").count() or not page.locator("#magic-overlay:not([hidden])").count():
        if page.locator("#btn-intro-magic").is_visible():
            page.click("#btn-intro-magic")
        elif page.locator("#btn-open-magic").is_visible():
            page.click("#btn-open-magic")
    page.wait_for_selector("#magic-overlay:not([hidden])", timeout=8000)
    # Speed up audio / waits for CI
    page.evaluate(
        """() => {
          try {
            const st = JSON.parse(localStorage.getItem('kaka-learn-v1') || '{}');
            st.muted = true;
            if (st.profiles && st.profiles.kaka) st.profiles.kaka.muted = true;
            localStorage.setItem('kaka-learn-v1', JSON.stringify(st));
          } catch {}
        }"""
    )


def run_viewport(browser, base, name, vp):
    context = browser.new_context(
        viewport={"width": vp["width"], "height": vp["height"]},
        device_scale_factor=vp["device_scale_factor"],
        is_mobile=vp["is_mobile"],
        has_touch=vp["has_touch"],
        reduced_motion="reduce",
    )
    page = context.new_page()
    console_errors = []
    page.on("pageerror", lambda err: console_errors.append(str(err)))
    page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)

    # Stub slow audio helpers after scripts load via route? Better: after open, monkeypatch via evaluate on next navigation.
    open_magic(page, base)
    page.evaluate(
        """() => {
          // Soften waits for automated flow while keeping unlock/lock semantics.
          const origSetTimeout = window.setTimeout;
          window.setTimeout = (fn, ms, ...rest) => origSetTimeout(fn, Math.min(ms || 0, 40), ...rest);
        }"""
    )

    # Free mode: real word
    page.click("#btn-magic-free")
    page.wait_for_timeout(80)
    tray = page.locator("#magic-onset-tray button[data-silly='0']")
    assert tray.count() >= 4, f"{name}: expected real onset tiles"
    silly = page.locator("#magic-onset-tray button.is-silly")
    assert silly.count() == 1, f"{name}: expected exactly one silly tile in free mode"

    before = page.locator("#magic-shelf-count").inner_text()
    tray.first.click()
    page.wait_for_function(
        """() => {
          const el = document.getElementById('magic-reveal-word');
          return el && !el.textContent.includes('詞族') && !el.textContent.includes('聽下');
        }""",
        timeout=15000,
    )
    page.wait_for_timeout(200)
    after_real = page.locator("#magic-shelf-count").inner_text()
    assert "已變" in after_real or "全部變齊" in after_real, f"{name}: shelf should update after real word ({after_real})"
    assert after_real != before or "1" in after_real, f"{name}: collection should increase ({before} -> {after_real})"

    # Silly word: funny reaction, shelf count unchanged
    shelf_before_silly = page.locator("#magic-shelf-count").inner_text()
    silly.click()
    page.wait_for_function(
        """() => {
          const zh = document.getElementById('magic-reveal-zh');
          return zh && zh.textContent.includes('冇');
        }""",
        timeout=15000,
    )
    assert "🤪" in page.locator("#magic-reveal-emoji").inner_text() or page.locator("#magic-reveal").evaluate("el => el.classList.contains('is-silly-reveal')")
    shelf_after_silly = page.locator("#magic-shelf-count").inner_text()
    assert shelf_after_silly == shelf_before_silly, f"{name}: silly must not change shelf ({shelf_before_silly} -> {shelf_after_silly})"

    # Collect remaining real words until celebration (cap loops)
    for _ in range(12):
        count_text = page.locator("#magic-shelf-count").inner_text()
        if "全部變齊" in count_text:
            break
        remaining = page.locator("#magic-onset-tray button[data-silly='0']:not(.is-collected)")
        if remaining.count() == 0:
            break
        remaining.first.click()
        page.wait_for_timeout(900)
    assert "全部變齊" in page.locator("#magic-shelf-count").inner_text(), f"{name}: should complete family collection"

    # Quiz mode: listen-first mystery, no silly tiles, no emoji leakage in prompt
    page.click("#btn-magic-quiz")
    page.wait_for_selector("#magic-quiz-bar:not([hidden])")
    page.wait_for_timeout(120)
    assert page.locator("#magic-onset-tray button.is-silly").count() == 0, f"{name}: quiz must hide silly tiles"
    prompt = page.locator("#magic-quiz-prompt").inner_text()
    assert "聽下" in prompt, f"{name}: quiz prompt should be listen-first ({prompt})"
    assert "🐱" not in prompt and "貓" not in prompt, f"{name}: quiz must not show target emoji/zh"
    assert page.locator("#magic-reveal").evaluate("el => el.classList.contains('is-mystery')"), f"{name}: mystery silhouette required"
    reveal_word = page.locator("#magic-reveal-word").inner_text()
    assert "聽下" in reveal_word, f"{name}: reveal should hide target ({reveal_word})"

    # Replay button exists
    assert page.locator("#btn-magic-speak-target").is_visible()

    # Tap wrong then right if possible
    first = page.locator("#magic-onset-tray button[data-silly='0']").first
    first.click()
    page.wait_for_timeout(1200)

    assert_no_overflow(page, name)
    assert not console_errors, f"{name}: console errors: {console_errors}"
    context.close()
    print(f"  ✓ {name}")


def main():
    httpd, port = start_server()
    base = f"http://127.0.0.1:{port}"
    print(f"Magic Swap Phase 2 silent check @ {base}")
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(headless=True, args=["--mute-audio"])
            for name, vp in VIEWPORTS:
                run_viewport(browser, base, name, vp)
            browser.close()
    finally:
        httpd.shutdown()
    print("結論：換頭魔術箱 Phase 2 靜音檢查通過（三個家庭 viewport）")


if __name__ == "__main__":
    main()
