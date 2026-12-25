#!/usr/bin/env python3
"""Anti-slop targeted verifier: maps changed files to the exact minimal checks."""
from __future__ import annotations

import argparse
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _changed_files(base: str) -> list[str]:
    files: set[str] = set()
    if base:
        out = subprocess.check_output(
            ["git", "diff", "--no-renames", "--name-only", f"{base}...HEAD"],
            cwd=ROOT,
            text=True,
        )
        files.update(line.strip() for line in out.splitlines() if line.strip())
    else:
        for cmd in (
            ["git", "diff", "--no-renames", "--name-only", "HEAD"],
            ["git", "diff", "--no-renames", "--name-only", "--cached"],
            ["git", "ls-files", "--others", "--exclude-standard"],
        ):
            out = subprocess.check_output(cmd, cwd=ROOT, text=True)
            files.update(line.strip() for line in out.splitlines() if line.strip())
    return sorted(
        f for f in files
        if (ROOT / f).exists()
        and not f.startswith((".workbuddy/", ".cursor/", ".agents/plugins.json"))
    )


def plan_commands(files: list[str], *, skip_browser: bool = False) -> list[list[str]]:
    cmds: list[list[str]] = []
    seen: set[tuple[str, ...]] = set()
    scopes: set[str] = set()

    def add(cmd: list[str]) -> None:
        key = tuple(cmd)
        if key not in seen:
            seen.add(key)
            cmds.append(cmd)

    js_files = [f for f in files if f.endswith((".js", ".mjs", ".cjs")) and not f.startswith("assets/")]
    py_files = [f for f in files if f.endswith(".py")]
    for f in js_files:
        add(["node", "--check", f])
    if py_files:
        add([sys.executable, "-m", "py_compile", *py_files])

    run_home_layout = False
    for f in files:
        if f in ("AGENTS.md", "docs/handover.md"):
            scopes.add("docs")
        elif f in ("index.html", "css/hallmark-home.css", "scripts/test-home-layout.py"):
            scopes.add("core")
            run_home_layout = True
        elif f in ("js/storage.js", "scripts/test-storage.mjs"):
            scopes.add("core")
            add(["node", "scripts/test-storage.mjs"])
        elif f in ("js/app.js", "js/speech.js", "js/nav-back.js", "css/styles.css"):
            scopes.add("core")
            run_home_layout = True
        elif f in ("scripts/layout-scope.sh", ".github/workflows/ci.yml", "scripts/test-layout-scope.py"):
            add([sys.executable, "scripts/test-layout-scope.py"])
        elif f.startswith("scripts/check-invariants.py"):
            scopes.add("all")
        elif f.startswith(("data/common-sense-", "common-sense.", "css/common-sense", "js/common-sense")) or f in ("water-cycle.html", "scripts/test-common-sense.mjs"):
            scopes.add("common-sense")
            add(["node", "scripts/test-common-sense.mjs"])
        elif f.startswith(("interview-prep.", "data/interview-prep", "css/interview-prep", "js/interview-prep")) or f == "scripts/test-interview-prep.mjs":
            scopes.add("interview")
            add(["node", "scripts/test-interview-prep.mjs"])
        elif f.startswith(("js/phonics-", "css/phonics", "data/cinderella-", "data/carter-", "data/wacky-", "data/magic-", "family-storybook-en")) or f in ("js/story-demo.js", "js/emoji-spelling.js"):
            scopes.add("english")
        elif f.startswith(("js/math-", "css/math", "js/additionGame")):
            scopes.add("math")
        elif f.startswith(("data/words.js", "data/family-stories", "family-storybook.html", "css/family-storybook", "js/family-storybook", "js/family-story-write", "hanzi-write-", "fire-rescue", "js/fire-rescue", "js/hanzi-write")) or f == "scripts/test-xiamen-story-missions.py":
            scopes.add("chinese")
            if not skip_browser and (
                f.startswith(("data/family-stories", "family-storybook.html", "js/family-storybook", "js/family-story-write"))
                or f == "scripts/test-xiamen-story-missions.py"
            ):
                add([sys.executable, "scripts/test-xiamen-story-missions.py"])

    if "all" in scopes:
        add([sys.executable, "scripts/check-invariants.py"])
    else:
        for scope in sorted(scopes):
            add([sys.executable, "scripts/check-invariants.py", "--scope", scope])

    if run_home_layout and not skip_browser:
        add([sys.executable, "scripts/test-home-layout.py"])

    return cmds


def main() -> int:
    ap = argparse.ArgumentParser(description="Run only the exact checks required by changed files")
    ap.add_argument("--base", default="", help="Compare against git ref (default: working tree + staged)")
    ap.add_argument("--files", nargs="*", default=None, help="Explicit file list instead of git diff")
    ap.add_argument("--dry-run", action="store_true", help="Print planned commands without running them")
    ap.add_argument("--no-browser", action="store_true", help="Skip Playwright browser probes")
    args = ap.parse_args()

    files = args.files if args.files is not None else _changed_files(args.base)
    if not files:
        print("verify-changed: 沒有改動檔案，無需驗證。")
        return 0

    cmds = plan_commands(files, skip_browser=args.no_browser)
    print(f"verify-changed: {len(files)} 個改動檔 → {len(cmds)} 項精準檢查")
    for cmd in cmds:
        print("  $", " ".join(cmd))
    if args.dry_run:
        return 0

    t0 = time.monotonic()
    for cmd in cmds:
        res = subprocess.run(cmd, cwd=ROOT)
        if res.returncode != 0:
            print(f"verify-changed FAILED ({time.monotonic() - t0:.1f}s): {' '.join(cmd)}")
            return res.returncode
    print(f"verify-changed ALL OK ({time.monotonic() - t0:.1f}s)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
