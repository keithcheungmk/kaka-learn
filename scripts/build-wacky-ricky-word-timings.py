#!/usr/bin/env python3
"""Align Wacky Ricky printed sentence tokens to Whisper.cpp DTW word times.

Keeps existing wr001 timings unless --overwrite-wr001. Caches Whisper JSON
under /tmp/kaka-wr-timings. Does not rewrite audio or images.
"""
from __future__ import annotations

import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts"))

from wacky_ricky_blanks import load_wacky_manifest, write_wacky_manifest  # noqa: E402

MODEL = Path("/tmp/kaka-whisper-models/ggml-small.en-q5_1.bin")
CACHE = Path("/tmp/kaka-wr-timings")
METHOD = (
    "Whisper.cpp small.en-q5_1 DTW; unmatched printed tokens are estimates "
    "marked estimated:true; no human listening review."
)


def fold(text: str) -> str:
    value = (
        str(text or "")
        .replace("’", "'")
        .replace("‘", "'")
        .replace("“", '"')
        .replace("”", '"')
        .lower()
    )
    return "".join(char for char in value if char.isalnum() or char == "'")


def cache_key(audio_path: Path) -> str:
    return f"{audio_path.parent.name}-{audio_path.stem}"


def audio_duration_ms(page: dict, audio_path: Path | None) -> int:
    existing = page.get("audioDurationMs")
    if isinstance(existing, (int, float)) and existing > 0:
        return int(existing)
    if not audio_path:
        return 0
    result = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(audio_path),
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    try:
        return int(float(result.stdout.strip()) * 1000)
    except ValueError:
        return 0


def resolve_audio(page: dict) -> Path | None:
    rel = str(page.get("audio") or "").lstrip("./")
    if not rel:
        return None
    path = ROOT / rel
    return path if path.is_file() else None


def whisper_json(audio_path: Path) -> dict:
    CACHE.mkdir(parents=True, exist_ok=True)
    key = cache_key(audio_path)
    out = CACHE / key
    json_path = CACHE / f"{key}.json"
    if json_path.is_file():
        return json.loads(json_path.read_text(encoding="utf-8"))
    if not MODEL.is_file():
        raise SystemExit(f"missing Whisper model: {MODEL}")
    wav = CACHE / f"{key}.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(audio_path), "-ar", "16000", "-ac", "1", str(wav)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )
    subprocess.run(
        [
            "whisper-cli",
            "-m",
            str(MODEL),
            "-f",
            str(wav),
            "-l",
            "en",
            "-dtw",
            "small.en",
            "--no-flash-attn",
            "-ojf",
            "-of",
            str(out),
            "--no-prints",
        ],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=True,
    )
    wav.unlink(missing_ok=True)
    return json.loads(json_path.read_text(encoding="utf-8"))


def whisper_words(payload: dict) -> list[dict]:
    words: list[dict] = []
    for segment in payload.get("transcription") or []:
        current: dict | None = None
        for token in segment.get("tokens") or []:
            text = str(token.get("text") or "")
            if text.startswith("[_"):
                continue
            offsets = token.get("offsets") or {}
            start = offsets.get("from")
            end = offsets.get("to")
            dtw = token.get("t_dtw")
            starts_word = text[:1].isspace() or current is None
            if starts_word:
                if current:
                    words.append(current)
                start_ms = (
                    int(dtw) * 10
                    if isinstance(dtw, (int, float)) and dtw >= 0
                    else start
                )
                current = {
                    "text": text.strip(),
                    "startMs": start_ms,
                    "endMs": end,
                }
            elif current is not None:
                current["text"] += text
                if isinstance(end, (int, float)):
                    current["endMs"] = end
        if current:
            words.append(current)
    cleaned: list[dict] = []
    for word in words:
        key = fold(word["text"])
        if not key:
            continue
        start = word.get("startMs")
        end = word.get("endMs")
        if not isinstance(start, (int, float)):
            continue
        if not isinstance(end, (int, float)) or end < start:
            end = start
        cleaned.append({"key": key, "startMs": int(start), "endMs": int(end)})
    for index, word in enumerate(cleaned[:-1]):
        nxt = cleaned[index + 1]["startMs"]
        if nxt > word["startMs"]:
            word["endMs"] = max(word["endMs"], nxt)
    return cleaned


def speech_onset_ms(audio_path: Path | None) -> int:
    if not audio_path:
        return 0
    wav = CACHE / f"{cache_key(audio_path)}-onset.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(audio_path), "-ar", "16000", "-ac", "1", str(wav)],
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
        check=False,
    )
    if not wav.is_file():
        return 0
    import math
    import struct
    import wave

    try:
        with wave.open(str(wav), "rb") as handle:
            frames = handle.getnframes()
            rate = handle.getframerate()
            raw = handle.readframes(frames)
    except wave.Error:
        wav.unlink(missing_ok=True)
        return 0
    wav.unlink(missing_ok=True)
    samples = struct.unpack("<" + "h" * (len(raw) // 2), raw)
    window = max(int(rate * 0.05), 1)
    for index in range(0, len(samples), window):
        chunk = samples[index:index + window]
        if not chunk:
            break
        rms = math.sqrt(sum(sample * sample for sample in chunk) / len(chunk))
        if rms >= 400:
            return int(index / rate * 1000)
    return 0


def interpolate(
    sentence: list[str],
    matched: list[dict | None],
    duration_ms: int,
    onset_ms: int = 0,
) -> list[dict | None]:
    timings: list[dict | None] = [None] * len(sentence)
    known = [index for index, item in enumerate(matched) if item]
    if not known:
        if not sentence:
            return timings
        start = min(max(onset_ms, 0), max(duration_ms - 1, 0))
        span = max(duration_ms - start, 1)
        step = span / len(sentence)
        return [
            {"startMs": int(start + index * step), "endMs": int(start + (index + 1) * step), "estimated": True}
            for index in range(len(sentence))
        ]
    for index, item in enumerate(matched):
        if item:
            timings[index] = {"startMs": item["startMs"], "endMs": max(item["endMs"], item["startMs"] + 40)}
    first = known[0]
    if first > 0:
        start = min(max(onset_ms, 0), timings[first]["startMs"])
        end = timings[first]["startMs"]
        step = max(end - start, 1) / first
        for index in range(first):
            timings[index] = {
                "startMs": int(start + index * step),
                "endMs": int(start + (index + 1) * step),
                "estimated": True,
            }
    last = known[-1]
    if last < len(sentence) - 1:
        start = timings[last]["endMs"]
        end = max(duration_ms, start + 40)
        remain = len(sentence) - 1 - last
        step = max(end - start, 1) / remain
        for offset, index in enumerate(range(last + 1, len(sentence))):
            timings[index] = {
                "startMs": int(start + offset * step),
                "endMs": int(start + (offset + 1) * step),
                "estimated": True,
            }
    for left, right in zip(known, known[1:]):
        gap = right - left - 1
        if gap <= 0:
            continue
        start = timings[left]["endMs"]
        end = max(timings[right]["startMs"], start + gap * 40)
        step = (end - start) / gap
        for offset, index in enumerate(range(left + 1, right)):
            timings[index] = {
                "startMs": int(start + offset * step),
                "endMs": int(start + (offset + 1) * step),
                "estimated": True,
            }
    return timings


def align_page(sentence: list[str], words: list[dict], duration_ms: int, onset_ms: int = 0) -> list[dict | None]:
    matched: list[dict | None] = [None] * len(sentence)
    cursor = 0
    for index, token in enumerate(sentence):
        key = fold(token)
        if not key:
            continue
        found = None
        for look in range(cursor, len(words)):
            candidate = words[look]["key"]
            if candidate == key or candidate.startswith(key) or key.startswith(candidate):
                found = look
                break
        if found is None:
            continue
        start = words[found]
        end = start
        consumed = start["key"]
        look = found
        while consumed != key and look + 1 < len(words) and key.startswith(consumed):
            look += 1
            consumed += words[look]["key"]
            end = words[look]
        matched[index] = {"startMs": start["startMs"], "endMs": end["endMs"]}
        cursor = look + 1
    return interpolate(sentence, matched, duration_ms, onset_ms)


def coverage(payload: dict) -> tuple[int, int, list[str]]:
    pages = 0
    ready = 0
    missing: list[str] = []
    for book in payload.get("books", []):
        for page in book.get("pages", []):
            if not page.get("audio"):
                continue
            pages += 1
            sentence = page.get("sentence") or []
            timings = page.get("wordTimings")
            if isinstance(timings, list) and len(timings) == len(sentence):
                ready += 1
            else:
                missing.append(f"{book.get('id')} pdf{page.get('pdfPage')}")
    return pages, ready, missing


def generate(payload: dict, *, overwrite_wr001: bool = False) -> dict:
    for book in payload.get("books", []):
        generated = False
        for page in book.get("pages", []):
            sentence = page.get("sentence") or []
            existing = page.get("wordTimings")
            if (
                book.get("id") == "wr001"
                and not overwrite_wr001
                and isinstance(existing, list)
                and len(existing) == len(sentence)
            ):
                continue
            audio_path = resolve_audio(page)
            if not audio_path or not sentence:
                continue
            words = whisper_words(whisper_json(audio_path))
            duration = audio_duration_ms(page, audio_path)
            page["wordTimings"] = align_page(sentence, words, duration, speech_onset_ms(audio_path))
            generated = True
        if generated and (book.get("id") != "wr001" or overwrite_wr001):
            book["wordTimingMethod"] = METHOD
    return payload


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    parser.add_argument("--overwrite-wr001", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    payload = load_wacky_manifest()
    if not args.check:
        generate(payload, overwrite_wr001=args.overwrite_wr001)
        if not args.dry_run:
            write_wacky_manifest(payload)
    pages, ready, missing = coverage(payload)
    print(json.dumps({
        "pages_with_audio": pages,
        "pages_with_timings": ready,
        "missing": missing[:20],
        "missing_count": len(missing),
    }, ensure_ascii=False, indent=2))
    return 0 if not missing else 1


if __name__ == "__main__":
    raise SystemExit(main())
