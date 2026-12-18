#!/usr/bin/env python3
"""用 Microsoft Edge Neural 語音（zh-CN-XiaoxiaoNeural）並發生成熊貓小普 100% 純普通話錄音。"""
import asyncio, json, subprocess, sys, tempfile
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "pth" / "xiaopu" / "audio"
VOICE = "zh-CN-XiaoxiaoNeural"
RATE = "-10%"
FORCE = "--force" in sys.argv


def load_lines() -> dict[str, str]:
    raw = subprocess.check_output(
        ["node", "-e", "import('./js/xiaopu-data.js').then(m=>process.stdout.write(JSON.stringify(m.audioLines())))"],
        cwd=ROOT, text=True,
    )
    return json.loads(raw)


async def synth_one(sem: asyncio.Semaphore, tmp: Path, cid: str, text: str) -> dict:
    dst = OUT / f"{cid}.m4a"
    if FORCE or not dst.exists():
        mp3 = tmp / f"{cid}.mp3"
        async with sem:
            for attempt in range(3):
                try:
                    await edge_tts.Communicate(text, voice=VOICE, rate=RATE).save(str(mp3))
                    break
                except Exception:
                    if attempt == 2:
                        raise
                    await asyncio.sleep(1.0 * (attempt + 1))
        subprocess.run([
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(mp3),
            "-af", "loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.10",
            "-ac", "1", "-ar", "24000", "-c:a", "aac", "-b:a", "16k",
            "-movflags", "+faststart", str(dst),
        ], check=True)
    dur = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries", "format=duration",
        "-of", "default=noprint_wrappers=1:nokey=1", str(dst),
    ], text=True).strip())
    size = dst.stat().st_size
    if not (0.2 < dur < 12) or size > 150000:
        raise RuntimeError(f"Invalid audio {cid}: {dur}s {size}B")
    return {"id": cid, "text": text, "duration": round(dur, 2), "bytes": size}


async def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    lines = load_lines()
    wanted = {f"{cid}.m4a" for cid in lines}
    for p in OUT.glob("*.m4a"):
        if p.name not in wanted:
            p.unlink()
    sem = asyncio.Semaphore(6)
    with tempfile.TemporaryDirectory(prefix="xiaopu-neural-") as td:
        tmp = Path(td)
        items = await asyncio.gather(*(synth_one(sem, tmp, cid, text) for cid, text in lines.items()))
    items.sort(key=lambda x: x["id"])
    (OUT / "manifest.json").write_text(
        json.dumps({"version": 3, "locale": "zh_CN", "voice": VOICE, "rate": RATE, "items": items}, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    total_kb = sum(x["bytes"] for x in items) / 1024
    print(f"Built {len(items)} {VOICE} clips ({total_kb:.0f} KB).")


if __name__ == "__main__":
    asyncio.run(main())
