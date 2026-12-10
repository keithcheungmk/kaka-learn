#!/usr/bin/env python3
"""Build Cinderella CL001-CL012 manifest, page MP3 slices, and wordTimings."""
from __future__ import annotations

import json
import re
import subprocess
import sys
from difflib import SequenceMatcher
from pathlib import Path

import fitz

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

import wacky_ricky_blanks as blanks_lib  # noqa: E402

PDF_DIR = Path("/Volumes/T7/Little Fox/level03（10部）/Cinderella 制作故事书")
MP3_DIR = Path("/Volumes/T7/Little Fox/level03（10部）/Cinderella MP3")
WHISPER_CACHE = Path("/tmp/kaka-cl-whisper")
ASSETS_OUT = ROOT / "assets" / "story-demo" / "cinderella"
MANIFEST_OUT = ROOT / "data" / "cinderella-manifest.js"

# Add Cinderella character names/titles so blanks always target teachable content words.
blanks_lib.FAMILY_NAMES.update({
    "ella", "cinderella", "stepmother", "stepsister", "stepsisters",
    "prince", "king", "queen", "fairy", "godmother", "maid",
})


def fold(text: str) -> str:
    value = (
        str(text or "")
        .replace("’", "'")
        .replace("‘", "'")
        .replace("“", '"')
        .replace("”", '"')
        .lower()
    )
    return "".join(c for c in value if c.isalnum() or c == "'")


def clean_pdf_page_tokens(page: fitz.Page, printed_num: int) -> list[str]:
    lines = [ln.strip() for ln in page.get_text("text").splitlines() if ln.strip()]
    if lines and lines[-1] == str(printed_num):
        lines = lines[:-1]
    text = re.sub(r"\s+", " ", " ".join(lines)).strip()
    return [tok for tok in text.split(" ") if tok]


def extract_whisper_words(json_path: Path) -> list[dict]:
    data = json.loads(json_path.read_text(encoding="utf-8"))
    words: list[dict] = []
    for seg in data.get("transcription", []):
        tokens = seg.get("tokens") or []
        if not tokens:
            continue
        cur_text = ""
        cur_start: int | None = None
        cur_end: int | None = None
        for tok in tokens:
            raw = tok.get("text", "")
            if raw.startswith("[_"):
                continue
            off = tok.get("offsets") or {}
            t0 = int(off.get("from", 0))
            t1 = int(off.get("to", t0))
            if raw.startswith(" ") and cur_text:
                f = fold(cur_text)
                if f:
                    words.append({"fold": f, "startMs": cur_start, "endMs": cur_end})
                cur_text = raw.lstrip()
                cur_start = t0
                cur_end = t1
            else:
                if cur_start is None:
                    cur_start = t0
                cur_text += raw
                cur_end = max(cur_end or t1, t1)
        if cur_text:
            f = fold(cur_text)
            if f:
                words.append({"fold": f, "startMs": cur_start, "endMs": cur_end})
    return words


def ffprobe_duration_ms(path: Path) -> int:
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(path)],
        text=True,
    ).strip()
    return int(round(float(out) * 1000))


def align_book(pages_tokens: list[list[str]], w_words: list[dict], total_ms: int) -> list[tuple[int, int, list[dict]]]:
    flat_printed: list[tuple[int, int, str, str]] = []
    for p_idx, toks in enumerate(pages_tokens):
        for t_idx, raw in enumerate(toks):
            flat_printed.append((p_idx, t_idx, raw, fold(raw)))

    p_folds = [item[3] for item in flat_printed]
    w_folds = [w["fold"] for w in w_words]
    sm = SequenceMatcher(None, p_folds, w_folds, autojunk=False)
    matched: list[dict | None] = [None] * len(flat_printed)
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                matched[i1 + k] = w_words[j1 + k]
        elif tag == "replace" and (i2 - i1) == (j2 - j1):
            for k in range(i2 - i1):
                matched[i1 + k] = w_words[j1 + k]

    # Interpolate any unmatched printed token linearly between neighbors
    n = len(flat_printed)
    resolved: list[tuple[int, int, bool]] = [(0, 0, True)] * n
    i = 0
    while i < n:
        if matched[i] is not None:
            resolved[i] = (matched[i]["startMs"], matched[i]["endMs"], False)
            i += 1
        else:
            j = i
            while j < n and matched[j] is None:
                j += 1
            prev_end = resolved[i - 1][1] if i > 0 else 0
            next_start = matched[j]["startMs"] if j < n else total_ms
            span = max(80, next_start - prev_end)
            count = j - i
            step = span / count
            for k in range(count):
                s = int(round(prev_end + k * step))
                e = int(round(prev_end + (k + 1) * step))
                resolved[i + k] = (s, max(s + 40, e), True)
            i = j

    # Group back by page and compute clean silence midpoints between pages
    page_ranges: list[tuple[int, int]] = []
    cursor = 0
    for toks in pages_tokens:
        cnt = len(toks)
        page_ranges.append((cursor, cursor + cnt))
        cursor += cnt

    cuts: list[tuple[int, int]] = []
    for p_idx, (a, b) in enumerate(page_ranges):
        first_s = resolved[a][0]
        last_e = resolved[b - 1][1]
        if p_idx == 0:
            cut_s = max(0, first_s - 250)
        else:
            prev_e = resolved[page_ranges[p_idx - 1][1] - 1][1]
            mid = (prev_e + first_s) // 2
            cut_s = max(prev_e, min(first_s - 80, mid))
        if p_idx == len(page_ranges) - 1:
            cut_e = min(total_ms, last_e + 450)
        else:
            next_s = resolved[page_ranges[p_idx + 1][0]][0]
            mid = (last_e + next_s) // 2
            cut_e = min(next_s, max(last_e + 120, mid))
        cuts.append((cut_s, max(cut_s + 300, cut_e)))

    results = []
    for p_idx, (a, b) in enumerate(page_ranges):
        cut_s, cut_e = cuts[p_idx]
        timings = []
        for idx in range(a, b):
            s, e, est = resolved[idx]
            rel_s = max(0, s - cut_s)
            rel_e = max(rel_s + 40, e - cut_s)
            entry = {"word": flat_printed[idx][2], "startMs": rel_s, "endMs": rel_e}
            if est:
                entry["estimated"] = True
            timings.append(entry)
        results.append((cut_s, cut_e, timings))
    return results


def main() -> None:
    pdfs = sorted(p for p in PDF_DIR.glob("*.pdf") if not p.name.startswith("._"))
    mp3s = sorted(p for p in MP3_DIR.glob("*.mp3") if not p.name.startswith("._"))
    assert len(pdfs) == 12 and len(mp3s) == 12

    books = []
    total_mp3_bytes = 0
    for idx, (pdf_path, mp3_path) in enumerate(zip(pdfs, mp3s), 1):
        cl_id = f"cl{idx:03d}"
        cl_label = f"CL{idx:03d}"
        doc = fitz.open(pdf_path)
        title_lines = [ln.strip() for ln in doc[0].get_text("text").splitlines() if ln.strip()]
        title = title_lines[0] if title_lines else f"Cinderella {idx}"

        pages_tokens = [clean_pdf_page_tokens(doc[p], p) for p in range(1, len(doc))]
        w_words = extract_whisper_words(WHISPER_CACHE / f"{cl_id}.json")
        total_ms = ffprobe_duration_ms(mp3_path)
        aligned = align_book(pages_tokens, w_words, total_ms)

        book_dir = ASSETS_OUT / cl_id
        book_dir.mkdir(parents=True, exist_ok=True)
        pages = []
        for pno, (toks, (cut_s, cut_e, timings)) in enumerate(zip(pages_tokens, aligned), 1):
            mp3_out = book_dir / f"{cl_id}-page-{pno:02d}.mp3"
            if not mp3_out.exists():
                subprocess.run(
                    [
                        "ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", "-y",
                        "-i", str(mp3_path),
                        "-ss", f"{cut_s / 1000:.3f}",
                        "-to", f"{cut_e / 1000:.3f}",
                        "-ac", "1", "-ar", "22050", "-vn", "-map_metadata", "-1", "-codec:a", "libmp3lame",
                        "-b:a", "32k", "-write_xing", "0", str(mp3_out),
                    ],
                    check=True,
                )
            total_mp3_bytes += mp3_out.stat().st_size
            pages.append({
                "pdfPage": pno + 1,
                "printedPage": pno,
                "sentence": toks,
                "blanks": [],
                "choices": [],
                "image": f"./assets/story-demo/cinderella/{cl_id}/pages/page-{pno:02d}.webp",
                "audio": f"./assets/story-demo/cinderella/{cl_id}/{cl_id}-page-{pno:02d}.mp3",
                "audioDurationMs": cut_e - cut_s,
                "wordTimings": timings,
            })

        books.append({
            "id": cl_id,
            "title": title,
            "cfLabel": cl_label,
            "series": "cinderella",
            "cover": f"./assets/story-demo/cinderella/{cl_id}/pages/page-01.webp",
            "pages": pages,
        })
        est_cnt = sum(1 for pg in pages for wt in pg["wordTimings"] if wt.get("estimated"))
        tot_cnt = sum(len(pg["wordTimings"]) for pg in pages)
        print(f"{cl_label} ({title}): {len(pages)}p, {tot_cnt - est_cnt}/{tot_cnt} exact Whisper word alignments")

    payload = {
        "series": "Cinderella",
        "wordTimingMethod": "Whisper.cpp small.en-q5_1 DTW; unmatched printed tokens are estimates marked estimated:true.",
        "books": books,
    }
    payload = blanks_lib.apply_blanks_to_manifest(payload)

    MANIFEST_OUT.write_text(
        "window.KakaCinderellaManifest = " + json.dumps(payload, ensure_ascii=False, indent=2) + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {MANIFEST_OUT} | Total MP3 size: {total_mp3_bytes / (1024*1024):.2f} MB")


if __name__ == "__main__":
    main()
