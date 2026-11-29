#!/usr/bin/env python3
"""Keep the PTH smoke child process audibly silent."""
from pathlib import Path

root = Path(__file__).resolve().parents[1]
child = (root / 'scripts/test-pth-browser.cjs').read_text()
wrapper = (root / 'scripts/smoke-shots.py').read_text()
assert "process.env.KAKA_TEST_AUDIO_MUTED!=='0'" in child
assert "args:['--mute-audio']" in child
assert 'KAKA_TEST_AUDIO_MUTED="1"' in wrapper
print('PTH child-process audio silence contract passed')
