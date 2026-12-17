#!/usr/bin/env python3
"""Fast (~10s) targeted Playwright layout & interaction check for #screen-profiles and #screen-home."""
from __future__ import annotations

import argparse
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

VIEWPORTS = [
    ("iPadPro11-直", 834, 1210),
    ("iPadPro11-橫", 1210, 834),
    ("iPhone16ProMax-直", 430, 932),
    ("iPhone16ProMax-橫", 932, 430),
]

REQUIRED_HOME_IDS = [
    "btn-start-topics",
    "btn-start-english",
    "btn-start-putonghua",
    "btn-start-math",
    "btn-start-common-sense",
    "btn-start-interview-prep",
]


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return int(s.getsockname()[1])


def _launch_browser(pw, channel: str):
    kwargs = {"args": ["--mute-audio"]}
    if channel:
        return pw.chromium.launch(channel=channel, **kwargs)
    try:
        return pw.chromium.launch(**kwargs)
    except Exception:
        return pw.chromium.launch(channel="chrome", **kwargs)


def main() -> int:
    ap = argparse.ArgumentParser(description="Targeted layout probe for #screen-profiles and #screen-home")
    ap.add_argument("--url", default="", help="Base URL (starts a local static server if omitted)")
    ap.add_argument("--channel", default="", help="Browser channel (e.g. chrome)")
    args = ap.parse_args()

    srv = None
    base_url = args.url.rstrip("/")
    if not base_url:
        port = _free_port()
        srv = subprocess.Popen(
            [sys.executable, "-m", "http.server", str(port), "--bind", "127.0.0.1"],
            cwd=str(ROOT),
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        base_url = f"http://127.0.0.1:{port}"
        time.sleep(0.5)

    try:
        from playwright.sync_api import sync_playwright

        with sync_playwright() as pw:
            browser = _launch_browser(pw, args.channel)
            for name, w, h in VIEWPORTS:
                ctx = browser.new_context(viewport={"width": w, "height": h}, is_mobile=True, has_touch=True)
                pg = ctx.new_page()
                errs: list[str] = []
                not_found: list[str] = []
                pg.on("pageerror", lambda e: errs.append(str(e)))
                pg.on("console", lambda m: errs.append(m.text) if m.type == "error" else None)
                pg.on("response", lambda r: not_found.append(r.url) if r.status == 404 else None)
                pg.add_init_script(
                    """(() => {
                      window.__spoken = [];
                      if (window.speechSynthesis) {
                        window.speechSynthesis.speak = (u) => {
                          if (u && u.text) window.__spoken.push(u.text);
                          setTimeout(() => u.onend && u.onend({ type: 'end' }), 0);
                        };
                      }
                    })();"""
                )

                pg.goto(f"{base_url}/index.html", wait_until="networkidle")
                pg.wait_for_selector("#screen-profiles.active #btn-profile-kaka")

                prof = pg.evaluate(
                    """() => {
                      const de = document.documentElement;
                      const scr = document.querySelector('#screen-profiles');
                      const r = document.querySelector('#btn-profile-heihei').getBoundingClientRect();
                      return {
                        ox: de.scrollWidth - de.clientWidth,
                        cardBottom: Math.round(r.bottom),
                        canScroll: scr.scrollHeight > scr.clientHeight,
                      };
                    }"""
                )
                assert prof["ox"] <= 1, f"{name} #screen-profiles horizontal overflow: {prof}"
                assert prof["cardBottom"] <= h or prof["canScroll"], f"{name} #screen-profiles clipped: {prof}"

                pg.click("#btn-profile-kaka")
                pg.wait_for_selector("#screen-home.active #btn-start-common-sense")
                pg.wait_for_timeout(400)

                home = pg.evaluate(
                    """(ids) => {
                      const de = document.documentElement;
                      const missing = ids.filter((id) => !document.querySelector(`#screen-home #${id}`));
                      return {
                        ox: de.scrollWidth - de.clientWidth,
                        missing,
                        spoken: window.__spoken || [],
                      };
                    }""",
                    REQUIRED_HOME_IDS,
                )
                assert home["ox"] <= 1, f"{name} #screen-home horizontal overflow: {home}"
                assert not home["missing"], f"{name} #screen-home missing entries: {home['missing']}"
                assert any("卡卡" in t for t in home["spoken"]), f"{name} missing profile greeting: {home['spoken']}"
                assert not not_found, f"{name} 404 assets: {not_found}"
                assert not errs, f"{name} console/page errors: {errs}"
                ctx.close()
            browser.close()
        print(f"home-layout OK ({len(VIEWPORTS)} viewports, 0 errors)")
        return 0
    finally:
        if srv is not None:
            srv.terminate()
            try:
                srv.wait(timeout=3)
            except subprocess.TimeoutExpired:
                srv.kill()


if __name__ == "__main__":
    raise SystemExit(main())
