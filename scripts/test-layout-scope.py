#!/usr/bin/env python3
"""Verify changed-file classification used by CI and deployment."""
from pathlib import Path
import os
import subprocess
import tempfile
import textwrap
import shutil

root = Path(__file__).resolve().parents[1]
script = root / 'scripts/layout-scope.sh'


def flags(*, full=False, home=False, hanzi=False, listen=False, book_dash=False) -> str:
    b = lambda v: 'true' if v else 'false'
    return f'full={b(full)}\nhome={b(home)}\nhanzi={b(hanzi)}\nlisten={b(listen)}\nbook_dash={b(book_dash)}\n'


cases = [
    ([], flags()),
    (['index.html'], flags(home=True)),
    (['css/hallmark-home.css'], flags(home=True)),
    (['scripts/test-home-layout.py'], flags(home=True)),
    (['data/hanzi-writer/life-word-data.js'], flags(hanzi=True)),
    (['data/hanzi-write-chars.js'], flags(hanzi=True)),
    (['data/fire-rescue-extra-chars.js'], flags(hanzi=True)),
    (['scripts/test-fire-rescue-quick.py'], flags(hanzi=True)),
    (['scripts/test-fire-rescue-pets.py'], flags(hanzi=True)),
    (['js/speech.js'], flags(full=True)),
    (['.github/workflows/ci.yml'], flags(full=True)),
    (['scripts/layout-scope.sh'], flags(full=True)),
    (['js/speech.js', 'hanzi-write-demo.html'], flags(full=True, hanzi=True)),
    (['data/hanzi-writer/life-word-data.js.bak'], flags()),
    (['css/listen-find.css'], flags(listen=True)),
    (['js/listen-find-scenes.js'], flags(listen=True)),
    (['assets/english-listen-find/zoo-scene.webp'], flags(listen=True)),
    (['scripts/test-listen-find-layout.py'], flags(listen=True)),
    (['book-dash-demo.html'], flags(book_dash=True)),
    (['data/book-dash/its-my-birthday.js'], flags(book_dash=True)),
    (['assets/book-dash/a-tiny-seed/page-08.webp'], flags(book_dash=True)),
    (['data/book-dash/its-my-birthday.js.bak'], flags()),
]
for paths, expected in cases:
    result = subprocess.run(['bash', str(script)], input='\n'.join(paths) + '\n', text=True, capture_output=True, check=True)
    assert result.stdout == expected, (paths, result.stdout)
for filename in ('css/styles.css', 'js/app.js', 'js/storage.js', 'js/speech.js', 'js/nav-back.js', 'scripts/qa-report.py', 'scripts/smoke-shots.py'):
    result = subprocess.run(['bash', str(script)], input=filename + '\n', text=True, capture_output=True, check=True)
    assert result.stdout == flags(full=True), filename
for filename in ('hanzi-write-demo.html', 'fire-rescue.html', 'js/fire-rescue.js', 'css/fire-rescue.css', 'assets/fire-rescue/hose.webp', 'scripts/test-fire-rescue-browser.py', 'js/hanzi-write-demo.js', 'css/hanzi-write-demo.css', 'data/hanzi-write-chars.js', 'data/hanzi-family-names.js', 'scripts/test-hanzi-family-names.py', 'scripts/test-hanzi-replay.py'):
    result = subprocess.run(['bash', str(script)], input=filename + '\n', text=True, capture_output=True, check=True)
    assert result.stdout == flags(hanzi=True), filename
for filename in ('book-dash-demo.html', 'book-dash-a-house-for-mouse.html', 'css/book-dash-demo.css', 'js/book-dash-demo.js', 'data/book-dash/its-my-birthday.js', 'scripts/test-three-book-dash.mjs', 'scripts/test-book-dash-layout.py'):
    result = subprocess.run(['bash', str(script)], input=filename + '\n', text=True, capture_output=True, check=True)
    assert result.stdout == flags(book_dash=True), filename
workflow = (root / '.github/workflows/ci.yml').read_text()
assert 'bash scripts/layout-scope.sh < "$changed_files" >> "$GITHUB_OUTPUT"' in workflow
assert 'python3 scripts/test-home-layout.py --url http://localhost:5173' in workflow
assert "steps.scope.outputs.home == 'true'" in workflow
assert 'python3 scripts/test-listen-find-layout.py' in workflow
assert "steps.scope.outputs.listen == 'true'" in workflow
assert "steps.scope.outputs.book_dash == 'true'" in workflow
assert 'node scripts/test-three-book-dash.mjs' in workflow
assert 'python3 scripts/test-book-dash-layout.py' in workflow
assert 'group: kaka-ci-${{ github.event_name }}-${{ github.ref }}' in workflow
assert 'cancel-in-progress: true' in workflow.split('\njobs:', 1)[0]
deploy = workflow.split('\n  deploy:\n', 1)[1]
assert 'group: pages\n      queue: max' in deploy
assert 'cancel-in-progress: true' not in deploy
assert 'gh api "repos/$GITHUB_REPOSITORY/git/ref/heads/main"' in deploy
assert 'needs: [invariants, layout]' in deploy
assert "github.ref == 'refs/heads/main'" in deploy
assert "github.event_name == 'push' || github.event_name == 'workflow_dispatch'" in deploy
assert 'always()' not in deploy and 'continue-on-error' not in deploy
assert 'name: site-${{ github.sha }}' in deploy
assert 'site-sha' in deploy and '"$GITHUB_SHA"' in deploy
assert 'test -f _site/.nojekyll' in deploy
assert 'build-site.sh' not in deploy
manual = (root / '.github/workflows/manual-regression.yml').read_text()
assert 'workflow_dispatch:' in manual
assert 'KAKA_TEST_AUDIO_MUTED: \'1\'' in manual
assert 'python3 scripts/smoke-shots.py --no-shots' in manual
scope = textwrap.dedent(workflow.split('        id: scope\n', 1)[1].split('        run: |\n', 1)[1].split('\n\n      - name: 安裝 playwright', 1)[0])
with tempfile.TemporaryDirectory() as tmp:
    repo = Path(tmp)
    def git(*args):
        return subprocess.run(['git', *args], cwd=repo, check=True, capture_output=True, text=True).stdout.strip()
    git('init', '-q')
    git('config', 'user.email', 'test@example.invalid')
    git('config', 'user.name', 'Test')
    (repo / 'scripts').mkdir()
    shutil.copy(script, repo / 'scripts/layout-scope.sh')
    (repo / 'js').mkdir()
    (repo / 'js/speech.js').write_text('speech')
    git('add', '.'); git('commit', '-qm', 'base')
    base = git('rev-parse', 'HEAD')
    git('mv', 'js/speech.js', 'js/new-speech.js')
    (repo / 'data').mkdir()
    (repo / 'data/hanzi-write-chars.js').write_text('hanzi')
    git('add', '.'); git('commit', '-qm', 'rename')
    def route(event, push_base='', pr_base=''):
        output = repo / 'output'
        output.write_text('')
        env = dict(os.environ, EVENT_NAME=event, PUSH_BASE=push_base, PR_BASE=pr_base, GITHUB_OUTPUT=str(output))
        subprocess.run(['bash', '-e', '-c', scope], cwd=repo, env=env, check=True, capture_output=True, text=True)
        return output.read_text()
    assert route('push', base) == flags(full=True, hanzi=True)
    assert route('pull_request', pr_base=base) == flags(full=True, hanzi=True)
    assert route('push', '0' * 40) == flags(full=True, home=True, hanzi=True, listen=True, book_dash=True)
    assert route('push') == flags(full=True, home=True, hanzi=True, listen=True, book_dash=True)
    assert route('workflow_dispatch') == flags(full=True, home=True, hanzi=True, listen=True, book_dash=True)
print(f'layout scope: {len(cases)} cases and CI passed')
