#!/usr/bin/env bash
# Classify changed paths supplied by stdin. Base selection remains in each workflow.
set -euo pipefail
full=false
home=false
hanzi=false
listen=false
book_dash=false
while IFS= read -r path; do
  case "$path" in
    css/styles.css|js/app.js|js/storage.js|js/speech.js|js/nav-back.js|.github/workflows/*|scripts/layout-scope.sh|scripts/qa-report.py|scripts/smoke-shots.py) full=true ;;
  esac
  case "$path" in
    index.html|css/hallmark-home.css|scripts/test-home-layout.py) home=true ;;
  esac
  case "$path" in
    hanzi-write-demo.html|fire-rescue.html|js/fire-rescue.js|css/fire-rescue.css|assets/fire-rescue/*|scripts/test-fire-rescue-browser.py|scripts/test-fire-rescue-pets.py|scripts/test-fire-rescue-quick.py|scripts/test-fire-rescue-quick-strokes.py|js/hanzi-write-demo.js|css/hanzi-write-demo.css|data/hanzi-write-chars.js|data/hanzi-family-names.js|data/fire-rescue-extra-chars.js|data/hanzi-writer/life-word-data.js|scripts/test-hanzi-family-names.py|scripts/test-hanzi-replay.py) hanzi=true ;;
  esac
  case "$path" in
    css/listen-find.css|js/listen-find.js|js/listen-find-scenes.js|js/listen-find-dialogue.js|assets/english-listen-find/*|scripts/test-listen-find.mjs|scripts/test-listen-find-layout.py) listen=true ;;
  esac
  case "$path" in
    book-dash-*.html|book-dash-demo.html|css/book-dash-*.css|js/book-dash-*.js|data/book-dash/*.js|data/book-dash/*.json|assets/book-dash/*|scripts/test-book-dash.mjs|scripts/test-three-book-dash.mjs|scripts/test-book-dash-layout.py|scripts/book-dash/*.py) book_dash=true ;;
  esac
done
printf 'full=%s\nhome=%s\nhanzi=%s\nlisten=%s\nbook_dash=%s\n' "$full" "$home" "$hanzi" "$listen" "$book_dash"
