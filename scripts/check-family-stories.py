#!/usr/bin/env python3
"""Validate first-edition KAKA family stories against verified book-card vocabulary."""
import json, re, subprocess, sys
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
manifest="global.window={};require('./data/family-stories/manifest.js');process.stdout.write(JSON.stringify(window.FAMILY_STORIES))"
stories=json.loads(subprocess.check_output(['node','-e',manifest],cwd=ROOT,text=True))
errors=[]
def norm(text): return re.sub(r'[，。！？、\s]','',text)

# Keith 2026-10-26：故事／生字任務用香港正式書面中文。
# 只掃學習欄位；唔掃「的／了」、角色專有名詞、英文 manifest、四格口語模式。
# 「係」單獨不掃（會誤殺「關係／系統」）；「係咪」用詞組。
ORAL_CHARS = '哋唔嚟咗喺冇睇攞俾啲咁喇啦喎㗎咩嘢嘅哦'
ORAL_PHRASES = (
    '係咪', '你哋', '我哋', '佢哋',
    '唔好', '唔係', '唔使',
    '掛住', '揸車', '沖涼', '好味', '落樓', '食雪糕',
    '好開心', '好忙', '好多', '好香', '好漂亮', '好清楚',
    '好好吃', '好好玩', '今日',
)
# 已係書面或專有名詞，即使含口語字亦不報。
ORAL_ALLOW_EXACT = set()

def oral_hits(text):
    if not text:
        return []
    remaining = str(text)
    hits = []
    for allowed in ORAL_ALLOW_EXACT:
        remaining = remaining.replace(allowed, '\u25a1' * len(allowed))
    for phrase in sorted(ORAL_PHRASES, key=len, reverse=True):
        if phrase in remaining:
            hits.append(phrase)
            remaining = remaining.replace(phrase, '\u25a1' * len(phrase))
    for ch in ORAL_CHARS:
        if ch in remaining:
            hits.append(ch)
    return hits

def scan_oral(label, field, value):
    if isinstance(value, (list, tuple)):
        for item in value:
            scan_oral(label, field, item)
        return
    hits = oral_hits(value)
    if hits:
        shown = '、'.join(hits)
        errors.append(f'{label}: {field} 要用香港正式書面中文，唔好用粵語口語「{shown}」')

# 自衛：掃描器要捉到口語，亦唔好誤殺書面「的／了」。
if '你哋' not in oral_hits('我好掛住你哋！') or '掛住' not in oral_hits('我好掛住你哋！'):
    errors.append('oral-scanner: must flag 你哋／掛住')
if oral_hits('我們的雨停了。'):
    errors.append('oral-scanner: must not flag written 的／了')
if oral_hits('這是系統關係。'):
    errors.append('oral-scanner: must not flag 係 inside 關係／系統')
HIDDEN_IDS={'park-kite','red-balloon','zhuhai-aquarium','chimelong-safari','paper-bridge','bus-visit','power-outage','hongkong-disney'}
# 凍結歷史例外（新故事一律遵守 2 學詞、不重複空格，唔再新增例外）
LEGACY_3_FOCUS_PAGES={('tianye-happy-day', 8), ('sam-supermarket-zoo', 8)}
LEGACY_REPEAT_FOCUS_IDS={
    '20261214-panda-place-birthday-beyblade',
    '20261218-xiamen-family-trip-part1',
    '20261219-xiamen-family-trip-part2',
}
MONOTONIC_DATE_START_ID='kai-tak-cruise-terminal'
WARMUP_REQUIRED_FROM_DATE='2026-12-05'
MIN_TOTAL_STORIES=39
MIN_PLAYABLE_STORIES=31
WRITE_PAGES={2,4,6}
write_chars={}
chars_path=ROOT/'data'/'family-stories'/'xiamen-write-chars.js'
if not chars_path.exists():
    errors.append('missing data/family-stories/xiamen-write-chars.js')
else:
    chars_raw=chars_path.read_text(encoding='utf-8')
    marker='window.KAKA_XIAMEN_WRITE_CHARS = '
    if marker not in chars_raw:
        errors.append('xiamen-write-chars.js must assign window.KAKA_XIAMEN_WRITE_CHARS')
    else:
        try:
            write_chars=json.loads(chars_raw.split(marker,1)[1].strip().rstrip(';'))
        except json.JSONDecodeError as exc:
            errors.append(f'xiamen-write-chars.js must contain valid JSON: {exc}')
story_html_path=ROOT/'family-storybook.html'
if story_html_path.exists() and 'data/family-stories/xiamen-write-chars.js' not in story_html_path.read_text(encoding='utf-8'):
    errors.append('family-storybook.html must load data/family-stories/xiamen-write-chars.js for the writing cards')
if len(stories)<MIN_TOTAL_STORIES: errors.append(f'Expected at least {MIN_TOTAL_STORIES} stories in catalog, found {len(stories)}')
seen_ids=set()
for story in stories:
    sid=story.get('id')
    if not sid or sid in seen_ids:
        errors.append(f'Duplicate or empty story id: {sid!r}')
    seen_ids.add(sid)
playable=[story for story in stories if not story.get('hidden') and not story.get('retired')]
if len(playable)<MIN_PLAYABLE_STORIES: errors.append(f'Expected at least {MIN_PLAYABLE_STORIES} playable stories, found {len(playable)}')
# 2026-11-15（啟德郵輪碼頭）起嘅真實日記必須按日期由舊到新排（書架渲染倒轉顯示最新喺最上）。
start_idx=next((idx for idx,s in enumerate(playable) if s.get('id')==MONOTONIC_DATE_START_ID), None)
if start_idx is None:
    errors.append(f'Missing monotonic anchor story {MONOTONIC_DATE_START_ID}')
else:
    for prev,curr in zip(playable[start_idx:], playable[start_idx+1:]):
        if str(curr.get('date') or '') < str(prev.get('date') or ''):
            errors.append(f'Playable diary dates must be non-decreasing from {MONOTONIC_DATE_START_ID}: {prev.get("id")} ({prev.get("date")}) > {curr.get("id")} ({curr.get("date")})')
for hid in sorted(HIDDEN_IDS):
    story=next((item for item in stories if item.get('id')==hid), None)
    if not story: errors.append(f'missing retired story {hid}')
    elif not story.get('hidden') and not story.get('retired'): errors.append(f'{hid} must set hidden or retired so kids do not see it on the shelf')
if any(story.get('id') in HIDDEN_IDS for story in playable):
    errors.append('hidden/retired stories must not appear in the playable shelf list')
for story in stories:
    label=story.get('id','?')
    if not re.fullmatch(r'20\d\d-\d\d-\d\d', str(story.get('date') or '')):
        errors.append(f'{label}: missing valid YYYY-MM-DD date field')
    if len(story.get('pages',[])) not in range(6,13): errors.append(f'{label}: page count must be 6-12')
    zh_blob=' '.join([
        str(story.get('title','')),
        str(story.get('summary','')),
        ' '.join(story.get('extensionWords',[])),
        ' '.join(
            ' '.join([
                page.get('sentence',''),
                page.get('dialogue',{}).get('text',''),
                ' '.join(page.get('tiles',[])),
                ' '.join(page.get('focusWords',[])),
                ' '.join(page.get('learn',[])),
                ' '.join(page.get('distractors',[])),
            ])
            for page in story.get('pages',[])
        ),
    ])
    if re.search(r'(?i)\b(?:bb\s*)?spa\b', zh_blob) or 'Spa' in zh_blob or 'SPA' in zh_blob:
        errors.append(f'{label}: story Chinese fields must not use English Spa / BB Spa')
    if 'spa' in label.lower():
        errors.append(f'{label}: story id must not contain spa')
    scan_oral(label, 'title', story.get('title', ''))
    scan_oral(label, 'summary', story.get('summary', ''))
    scan_oral(label, 'extensionWords', story.get('extensionWords', []))
    if story.get('artNote'):
        scan_oral(label, 'artNote', story.get('artNote'))
    cards={}
    for book in story.get('sourceBooks',[]):
        path=ROOT/'data'/'book-cards'/f'{book}.json'
        if not path.exists(): errors.append(f'{label}: missing source card {book}'); continue
        cards[book]={card['char'] for card in json.loads(path.read_text())['cards']}
    known=set().union(*cards.values()) if cards else set()
    for word in story.get('bookWords',[]):
        if word not in known: errors.append(f'{label}: book word {word} absent from source card(s)')
    allowed=set(story.get('bookWords',[]))|set(story.get('extensionWords',[]))
    for i,page in enumerate(story.get('pages',[]),1):
        page_label=f'{label} page {i}'
        if norm(''.join(page.get('tiles',[])))!=norm(page.get('sentence','')): errors.append(f'{page_label}: tiles do not rebuild sentence')
        for word in page.get('learn',[]):
            if word not in allowed: errors.append(f'{page_label}: unclassified learning word {word}')
        focus=page.get('focusWords',[])
        expected_focus=3 if (label, i) in LEGACY_3_FOCUS_PAGES else 2
        if len(focus)!=expected_focus: errors.append(f'{page_label}: expected exactly {expected_focus} focus words')
        if page.get('learn',[])!=focus: errors.append(f'{page_label}: learn words must match focusWords in sentence order')
        if len(page.get('distractors',[]))<2: errors.append(f'{page_label}: expected at least two distractors')
        positions=[]
        for word in focus:
            if word not in allowed: errors.append(f'{page_label}: focus word {word} has no source classification')
            start=page.get('sentence','').find(word)
            if start<0: errors.append(f'{page_label}: focus word {word} is absent from sentence')
            elif page.get('sentence','').count(word)!=1:
                if label in LEGACY_REPEAT_FOCUS_IDS:
                    positions.append((start,start+len(word),word))
                else:
                    errors.append(f'{page_label}: focus word {word} must occur once for an unambiguous blank')
            else: positions.append((start,start+len(word),word))
        positions.sort()
        for previous,following in zip(positions,positions[1:]):
            if following[0]<previous[1]: errors.append(f'{page_label}: focus words overlap in sentence')
        if [word for _,_,word in positions] != focus:
            errors.append(f'{page_label}: focusWords must follow sentence order')
        if set(focus) & set(page.get('distractors',[])):
            errors.append(f'{page_label}: a distractor duplicates a focus word')
        if not page.get('sentence'): errors.append(f'{page_label}: missing sentence')
        elif not re.search(r'[。！？]$',page['sentence']):
            errors.append(f'{page_label}: story text must end with a complete sentence')
        else:
            sentence_count=len(re.findall(r'[。！？]', page['sentence']))
            if sentence_count<1 or sentence_count>2:
                errors.append(f'{page_label}: story text must have 1-2 complete sentences (found {sentence_count})')
        speech=page.get('dialogue',{})
        if speech and speech.get('speaker') not in story.get('characters',[]): errors.append(f'{page_label}: dialogue speaker must be a listed story character')
        if speech and (not speech.get('text') or not re.search(r'[。！？]$',speech.get('text',''))): errors.append(f'{page_label}: dialogue must be a complete punctuated sentence')
        scan_oral(page_label, 'sentence', page.get('sentence', ''))
        scan_oral(page_label, 'tiles', page.get('tiles', []))
        scan_oral(page_label, 'learn', page.get('learn', []))
        scan_oral(page_label, 'focusWords', page.get('focusWords', []))
        scan_oral(page_label, 'distractors', page.get('distractors', []))
        scan_oral(page_label, 'dialogue', speech.get('text', ''))
    for asset in [f'{label}-p{i:02}.webp' for i in range(1,len(story.get('pages',[]))+1)]:
        if not (ROOT/'assets/family-stories/scenes'/asset).exists(): errors.append(f'{label}: missing art {asset}')
    warmup=story.get('warmupPairs')
    focus_words={word for page in story.get('pages',[]) for word in page.get('focusWords',[])}
    is_hidden=bool(story.get('hidden') or story.get('retired') or label in HIDDEN_IDS)
    if not is_hidden and str(story.get('date') or '')>=WARMUP_REQUIRED_FROM_DATE:
        if not warmup or len(warmup)!=3:
            errors.append(f'{label}: diary from {WARMUP_REQUIRED_FROM_DATE} onwards must have exactly 3 warmupPairs')
    if warmup is not None:
        if not isinstance(warmup,list) or len(warmup)!=3:
            errors.append(f'{label}: warmupPairs must have exactly 3 items when present')
        else:
            seen=set()
            for pair in warmup:
                word=str(pair.get('word') or '')
                image=str(pair.get('image') or '')
                if word not in focus_words: errors.append(f'{label}: warmup word {word} must be a page focusWord')
                if word in seen: errors.append(f'{label}: warmup word {word} is duplicated')
                seen.add(word)
                if not image.startswith(f'assets/family-stories/scenes/{label}-') or not (ROOT/image).exists():
                    errors.append(f'{label}: warmup image for {word} must be an existing story scene')
    # 改革欄位：所有可玩故事預設普通話＋第 2／4／6 頁兩字寫字（除非顯式標記 legacyCantoneseOnly）；隱藏故事不可有改革欄位。
    reform_fields=[field for field in ('readAloudDefault','writeWords') if field in story]
    if is_hidden and reform_fields:
        errors.append(f'{label}: 隱藏／退役故事唔可以有改革欄位（{"、".join(reform_fields)}）')
    if not is_hidden and not story.get('legacyCantoneseOnly'):
        missing=[field for field in ('readAloudDefault','writeWords') if field not in story]
        if missing: errors.append(f'{label}: 可玩故事缺少普通話朗讀或寫字欄位（{"、".join(missing)}）')
    if 'readAloudDefault' in story and story.get('readAloudDefault')!='mandarin':
        errors.append(f'{label}: readAloudDefault 只可以係 mandarin')
    write_words=story.get('writeWords')
    if write_words is not None:
        pages=story.get('pages',[])
        if story.get('readAloudDefault')!='mandarin':
            errors.append(f'{label}: 有 writeWords 就必須有 readAloudDefault: mandarin')
        if not isinstance(write_words,dict) or not write_words:
            errors.append(f'{label}: writeWords 必須係非空物件')
        else:
            for key,word in write_words.items():
                try: page_no=int(key)
                except (TypeError,ValueError):
                    errors.append(f'{label}: writeWords 頁碼 {key!r} 必須係數字'); continue
                if page_no not in WRITE_PAGES:
                    errors.append(f'{label}: 寫字只可以喺第 2、4、6 頁（而家第 {page_no} 頁）')
                if page_no<1 or page_no>len(pages):
                    errors.append(f'{label}: 寫字頁 {page_no} 超出故事頁數'); continue
                if not isinstance(word,str) or not word.strip():
                    errors.append(f'{label} 第 {page_no} 頁: writeWords 必須係非空字串'); continue
                chars=list(word)
                if len(chars)!=2:
                    errors.append(f'{label} 第 {page_no} 頁: 寫字詞「{word}」必須剛好兩個字（唔可以只寫單字）')
                for ch in chars:
                    data=write_chars.get(ch) if isinstance(write_chars,dict) else None
                    if not data or not data.get('strokes') or not data.get('medians'):
                        errors.append(f'{label} 第 {page_no} 頁: 字庫缺少「{ch}」的筆畫資料')
                page=pages[page_no-1]
                if word not in str(page.get('sentence','')):
                    errors.append(f'{label} 第 {page_no} 頁: 寫字詞「{word}」沒有出現在該頁句子')
                learn_words=[]
                for item in list(page.get('learn',[]))+list(page.get('focusWords',[])):
                    text=str(item)
                    if text not in learn_words: learn_words.append(text)
                if word not in learn_words:
                    errors.append(f'{label} 第 {page_no} 頁: 寫字詞「{word}」必須係該頁學詞（該頁學詞：{"、".join(learn_words)}）')
            if set(int(key) for key in write_words if str(key).lstrip('-').isdigit())!=WRITE_PAGES:
                errors.append(f'{label}: 改革故事的寫字頁必須剛好係第 2、4、6 頁')
if errors:
    print('\n'.join('FAIL: '+e for e in errors));sys.exit(1)
total_pages=sum(len(story.get('pages',[])) for story in stories)
reform_count=sum(1 for story in stories if story.get('writeWords'))
print(f'PASS: {len(stories)} stories in catalog ({len(playable)} playable, {len(stories)-len(playable)} hidden); {total_pages} pages total (6-10 each); source words, classified learning words, answer tiles, written Chinese, art paths and {reform_count} reform stories (Mandarin default, pages 2/4/6 writing, stroke data) validated.')
