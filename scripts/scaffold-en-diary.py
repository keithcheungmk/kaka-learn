#!/usr/bin/env python3
"""Scaffold and track English KAKA diary stories from the approved Chinese manifest."""
import argparse
import json
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

RETIRED_EN_IDS = {"rainbow-umbrella", "park-kite"}

CANTONESE_CHAR_MAP = {
    "卡卡": "Karl",
    "禧禧": "HeiHei",
    "浠榆": "Heiyu",
    "浠榆妹妹": "Heiyu",
    "爸爸": "Dad",
    "媽媽": "Mom",
    "傑叔叔": "Uncle Kit",
    "耀叔叔": "Uncle Yiu",
    "輝叔叔": "Uncle Fai",
    "馬叔叔": "Uncle Ma",
    "虹姑姑": "Auntie Hung",
    "蛙蛙": "Auntie WaWa",
    "Sandy 姨姨": "Auntie Sandy",
    "綺雯姨姨": "Auntie Yee-man",
    "公公": "Gunggung",
    "婆婆": "Popo",
    "爺爺": "Grandpa",
    "太婆": "Great-Grandma",
    "姨媽": "Auntie Yima",
    "大姨媽": "Big Auntie",
    "莉莉姨媽": "Auntie Lily",
    "琪琪契媽": "Godmother Kiki",
    "表舅父": "Great-Uncle",
    "朗朗表哥": "Cousin Longlong",
    "Mimi表姐": "Cousin Mimi",
    "咪咪表姐": "Cousin Mimi",
    "表哥": "Cousin",
    "表姐": "Cousin",
    "迪迪": "Dikdik",
    "樂樂哥哥": "Loklok",
    "樂樂": "Loklok",
    "雯雯表妹": "Manman",
    "雯雯": "Manman",
    "謙謙": "Himhim",
    "洋洋": "Yeungyeung",
    "洋洋媽媽": "Yeungyeung's Mom",
    "揚揚": "Yeungyeung",
    "喬喬": "Kiukiu",
    "澄澄": "Chingching",
    "晴晴": "Chingching",
    "Hermes": "Hermes",
    "Oli": "Oli",
    "Oli媽媽": "Oli's Mom",
    "老師": "Teacher",
    "分享日老師": "Teacher",
    "圖書館員": "Librarian",
    "護士姐姐": "Nurse",
    "醫生": "Doctor",
    "阿姨": "Auntie",
    "工作人員": "Staff",
    "動物園工作員（客串）": "Zookeeper",
    "叔叔（客串）": "Uncle",
    "卡卡和禧禧": "Karl",
}


def load_manifests():
    """Load FAMILY_STORIES and FAMILY_STORIES_EN via Node."""
    zh_cmd = "global.window={};require('./data/family-stories/manifest.js');process.stdout.write(JSON.stringify(window.FAMILY_STORIES))"
    en_cmd = "global.window={};require('./data/family-stories/manifest-en.js');process.stdout.write(JSON.stringify(window.FAMILY_STORIES_EN))"
    zh = json.loads(subprocess.check_output(["node", "-e", zh_cmd], cwd=ROOT, text=True))
    en = json.loads(subprocess.check_output(["node", "-e", en_cmd], cwd=ROOT, text=True))
    return zh, en


def map_characters(zh_chars):
    """Map Chinese character list to deduplicated Cantonese English names."""
    mapped = []
    for name in zh_chars or []:
        en_name = CANTONESE_CHAR_MAP.get(name, name)
        if en_name not in mapped:
            mapped.append(en_name)
    if "Karl" not in mapped:
        mapped.insert(0, "Karl")
    return mapped


def find_insert_hint(story_id, playable_zh, en_stories):
    """Return where story_id belongs in FAMILY_STORIES_EN to stay old -> new."""
    zh_order = [s["id"] for s in playable_zh]
    en_ids = [s["id"] for s in en_stories]
    target_idx = zh_order.index(story_id)
    for existing_id in en_ids:
        if zh_order.index(existing_id) > target_idx:
            return f"Insert BEFORE '{existing_id}' in window.FAMILY_STORIES_EN (preserving old -> new Chinese order)."
    return "Append at END of window.FAMILY_STORIES_EN (newest story so far)."


def cmd_list(playable_zh, en_ids):
    """Print playable diary stories from newest to oldest translation priority."""
    done_count = sum(1 for s in playable_zh if s["id"] in en_ids)
    print(f"English diary translation progress: {done_count}/{len(playable_zh)} playable stories\n")
    for idx, story in reversed(list(enumerate(playable_zh, 1))):
        status = "DONE" if story["id"] in en_ids else "TODO"
        date = story.get("date") or "undated"
        pages = len(story.get("pages") or [])
        chars = ", ".join(map_characters(story.get("characters")))
        print(f"[{status}] #{idx:02d} {story['id']} ({date}, {pages}p) - {story.get('title')} | chars: {chars}")


def cmd_scaffold(story_id, playable_zh, en_stories):
    """Print Chinese source pages and a ready-to-edit English JS object skeleton."""
    by_id = {s["id"]: s for s in playable_zh}
    story = by_id.get(story_id)
    if not story:
        print(f"Error: '{story_id}' is not a playable story in data/family-stories/manifest.js.", file=sys.stderr)
        sys.exit(1)

    pages = story.get("pages") or []
    missing_art = [
        f"{story_id}-p{i:02d}.webp"
        for i in range(1, len(pages) + 1)
        if not (ROOT / "assets/family-stories/scenes" / f"{story_id}-p{i:02d}.webp").exists()
    ]
    if missing_art:
        print(f"WARNING: Missing scene art files: {missing_art}", file=sys.stderr)

    en_chars = map_characters(story.get("characters"))
    insert_hint = find_insert_hint(story_id, playable_zh, en_stories)

    print(f"// === {story_id} ({story.get('date') or 'undated'}, {len(pages)} pages) ===")
    print(f"// Chinese Title: {story.get('title')} | Place: {story.get('place', '')}")
    print(f"// {insert_hint}")
    print("// Level: Age 6 / Primary 1 native English speaker. Use Cantonese romanization for people names (Heiyu, HeiHei, Loklok, etc.).\n")

    skeleton_pages = []
    for i, page in enumerate(pages, 1):
        speaker_zh = (page.get("dialogue") or {}).get("speaker", "")
        speaker_en = CANTONESE_CHAR_MAP.get(speaker_zh, speaker_zh or "Karl")
        if speaker_en not in en_chars:
            en_chars.append(speaker_en)
        zh_sent = page.get("sentence", "")
        zh_diag = (page.get("dialogue") or {}).get("text", "")
        zh_focus = ", ".join(page.get("focusWords") or [])
        zh_dist = ", ".join(page.get("distractors") or [])
        print(f"// Page {i} ZH: {zh_sent}")
        print(f"// Page {i} Dialogue ({speaker_zh} -> {speaker_en}): {zh_diag}")
        print(f"// Page {i} ZH Focus: [{zh_focus}] | ZH Distractors: [{zh_dist}]")
        skeleton_pages.append(
            f"""      {{
        // ZH: {zh_sent}
        sentence: 'TODO p{i} natural P1 English sentence.',
        focusWords: ['TODO1', 'TODO2'],
        distractors: ['DIST1', 'DIST2'],
        dialogue: {{ speaker: {json.dumps(speaker_en)}, text: 'TODO p{i} natural P1 dialogue.' }}
      }}"""
        )

    print("\n// --- Paste into data/family-stories/manifest-en.js ---")
    date_val = story.get("date")
    date_line = f"    date: '{date_val}',\n" if date_val else ""
    joined_pages = ",\n".join(skeleton_pages)
    print(f"""  {{
    id: '{story_id}',
    title: 'TODO English Title',
    place: 'TODO Full Place Name',
    readingPlace: 'TODO Short Place (<=28 chars)',
{date_line}    series: 'Karl Diary',
    characters: {json.dumps(en_chars)},
    summary: 'TODO one-sentence P1 English summary.',
    pages: [
{joined_pages}
    ]
  }},""")


def main():
    parser = argparse.ArgumentParser(description="Scaffold English KAKA diary stories.")
    parser.add_argument("story_id", nargs="?", help="Playable Chinese story id to scaffold.")
    parser.add_argument("--list", action="store_true", help="List all 23 playable stories and translation status.")
    parser.add_argument("--next", action="store_true", help="Scaffold the newest untranslated playable story.")
    args = parser.parse_args()

    zh, en = load_manifests()
    playable_zh = [s for s in zh if not s.get("hidden") and not s.get("retired") and s.get("id") not in RETIRED_EN_IDS]
    en_ids = {s["id"] for s in en}

    if args.list or (not args.story_id and not args.next):
        cmd_list(playable_zh, en_ids)
        return

    if args.next:
        todo = [s for s in reversed(playable_zh) if s["id"] not in en_ids]
        if not todo:
            print("All playable Chinese diary stories are already translated!")
            return
        cmd_scaffold(todo[0]["id"], playable_zh, en)
        return

    cmd_scaffold(args.story_id, playable_zh, en)


if __name__ == "__main__":
    main()
