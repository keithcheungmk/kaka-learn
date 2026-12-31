#!/usr/bin/env node
/**
 * Poteto-Mode 家庭日記寫入器：只讀單篇 ~3 KB 故事 JSON，自動校驗、附加至 manifest.js、
 * 並自動補齊缺字筆畫至 data/family-stories/xiamen-write-chars.js（唔再手改 931 KB 大檔）。
 *
 * 用法：
 *   node scripts/add-family-story.mjs <story.json> [--dry-run] [--offline] [--strokes-file <extra.json>]
 *   node scripts/add-family-story.mjs --compact-chars
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MANIFEST_PATH = path.join(ROOT, 'data/family-stories/manifest.js');
const WRITE_CHARS_PATH = path.join(ROOT, 'data/family-stories/xiamen-write-chars.js');
const CHAR_HEADER = [
  '/* Hanzi Writer Data 2.0.1 / Make Me a Hanzi; see vendor/hanzi-writer/CREDITS.md.',
  ' * Stroke paths for the diary writing words used by the reform stories.',
  ' */',
].join('\n');
const CHAR_MARKER = 'window.KAKA_XIAMEN_WRITE_CHARS = ';

const ORAL_CHARS = '哋唔嚟咗喺冇睇攞俾啲咁喇啦喎㗎咩嘢嘅哦';
const ORAL_PHRASES = [
  '係咪', '你哋', '我哋', '佢哋',
  '唔好', '唔係', '唔使',
  '掛住', '揸車', '沖涼', '好味', '落樓', '食雪糕',
  '好開心', '好忙', '好多', '好香', '好漂亮', '好清楚',
  '好好吃', '好好玩', '今日',
];
const WRITE_PAGES = [2, 4, 6];

const norm = (text) => String(text || '').replace(/[，。！？、\s]/g, '');

function oralHits(text) {
  if (!text) return [];
  let remaining = String(text);
  const hits = [];
  for (const phrase of [...ORAL_PHRASES].sort((a, b) => b.length - a.length)) {
    if (remaining.includes(phrase)) {
      hits.push(phrase);
      remaining = remaining.replaceAll(phrase, '\u25a1'.repeat(phrase.length));
    }
  }
  for (const ch of Array.from(ORAL_CHARS)) {
    if (remaining.includes(ch)) hits.push(ch);
  }
  return hits;
}

function assertWrittenChinese(label, value) {
  if (Array.isArray(value)) {
    for (const item of value) assertWrittenChinese(label, item);
    return;
  }
  const hits = oralHits(value);
  if (hits.length) {
    throw new Error(`${label} 要用香港正式書面中文，唔好用粵語口語「${hits.join('、')}」`);
  }
}

function loadManifestStories(manifestPath = MANIFEST_PATH) {
  const src = fs.readFileSync(manifestPath, 'utf8');
  const ctx = { window: {} };
  vm.runInNewContext(src, ctx);
  if (!Array.isArray(ctx.window.FAMILY_STORIES)) {
    throw new Error('manifest.js 未能載入 window.FAMILY_STORIES 陣列');
  }
  return { src, stories: ctx.window.FAMILY_STORIES };
}

function loadWriteChars(charsPath = WRITE_CHARS_PATH) {
  const raw = fs.readFileSync(charsPath, 'utf8');
  const idx = raw.indexOf(CHAR_MARKER);
  if (idx < 0) throw new Error('xiamen-write-chars.js 缺少 window.KAKA_XIAMEN_WRITE_CHARS 標記');
  const jsonPart = raw.slice(idx + CHAR_MARKER.length).trim().replace(/;\s*$/, '');
  return JSON.parse(jsonPart);
}

export function formatWriteCharsJs(charMap) {
  const entries = Object.entries(charMap).map(
    ([ch, data]) => `  ${JSON.stringify(ch)}: ${JSON.stringify(data)}`,
  );
  return `${CHAR_HEADER}\n${CHAR_MARKER}{\n${entries.join(',\n')}\n};\n`;
}

function loadLocalStrokeBanks() {
  const merged = {};
  const sources = [
    ['data/hanzi-write-chars.js', 'KAKA_HANZI_WRITE_BANK'],
    ['data/hanzi-family-names.js', 'KAKA_FAMILY_NAME_CHARS'],
    ['data/hanzi-writer/life-word-data.js', 'KAKA_LIFE_WORD_CHARS'],
  ];
  for (const [rel, key] of sources) {
    const full = path.join(ROOT, rel);
    if (!fs.existsSync(full)) continue;
    const ctx = { window: {} };
    vm.runInNewContext(fs.readFileSync(full, 'utf8'), ctx);
    const bank = ctx.window[key];
    if (bank && typeof bank === 'object') {
      for (const [ch, data] of Object.entries(bank)) {
        if (!merged[ch] && data && Array.isArray(data.strokes) && Array.isArray(data.medians)) {
          merged[ch] = pickStrokeFields(data);
        }
      }
    }
  }
  return merged;
}

function pickStrokeFields(data) {
  const out = { strokes: data.strokes, medians: data.medians };
  if (Array.isArray(data.radStrokes)) out.radStrokes = data.radStrokes;
  return out;
}

async function fetchHanziStroke(ch) {
  const url = `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(ch)}.json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`無法從 hanzi-writer-data 取得「${ch}」（HTTP ${res.status}）`);
  const data = await res.json();
  if (!Array.isArray(data.strokes) || !Array.isArray(data.medians)) {
    throw new Error(`hanzi-writer-data 回傳嘅「${ch}」筆畫格式異常`);
  }
  return pickStrokeFields(data);
}

function requireStrings(value, label, min = 0) {
  if (!Array.isArray(value) || value.length < min || value.some((v) => typeof v !== 'string' || !v.trim())) {
    throw new Error(`${label} 必須係至少 ${min} 個非空字串嘅陣列`);
  }
  return [...value];
}

export function normalizeAndValidateStory(input, existingStories, rootDir = ROOT) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('輸入 JSON 必須係故事物件');
  }
  for (const key of ['id', 'date', 'title', 'place', 'summary']) {
    if (typeof input[key] !== 'string' || !input[key].trim()) {
      throw new Error(`缺少必填字串欄位：${key}`);
    }
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(input.id)) {
    throw new Error(`id「${input.id}」只可用小寫英文字母、數字同連字號`);
  }
  if (input.id.includes('spa')) {
    throw new Error('故事 id 不可含 spa');
  }
  if (existingStories.some((s) => s.id === input.id)) {
    throw new Error(`故事 id「${input.id}」已存在於 manifest.js`);
  }
  if (!/^20\d\d-\d\d-\d\d$/.test(input.date)) {
    throw new Error(`date「${input.date}」必須係 YYYY-MM-DD 格式`);
  }
  const playable = existingStories.filter((s) => !s.hidden && !s.retired);
  const lastPlayable = playable.at(-1);
  if (!input.hidden && !input.retired && lastPlayable && input.date < String(lastPlayable.date || '')) {
    throw new Error(`新日記日期 ${input.date} 早過書架最新一篇 ${lastPlayable.id}（${lastPlayable.date}），請保持日期由舊到新`);
  }

  const characters = requireStrings(input.characters, 'characters', 1);
  if (!Array.isArray(input.pages) || input.pages.length < 6 || input.pages.length > 12) {
    throw new Error('pages 必須包含 6 至 12 頁');
  }

  const sourceBooks = requireStrings(input.sourceBooks ?? [], 'sourceBooks', 0);
  const bookWords = requireStrings(input.bookWords ?? [], 'bookWords', 0);
  const pages = input.pages.map((page, index) => {
    const pageNo = index + 1;
    const label = `第 ${pageNo} 頁`;
    if (!page || typeof page.sentence !== 'string' || !page.sentence.trim()) {
      throw new Error(`${label} 缺少 sentence`);
    }
    if (!/[。！？]$/.test(page.sentence)) {
      throw new Error(`${label} sentence 必須以「。」「！」或「？」結尾`);
    }
    const sentenceCount = (page.sentence.match(/[。！？]/g) || []).length;
    if (sentenceCount < 1 || sentenceCount > 2) {
      throw new Error(`${label} sentence 必須為 1 至 2 個完整句（現有 ${sentenceCount} 句）`);
    }

    const focusWords = requireStrings(page.focusWords, `${label} focusWords`, 2);
    if (focusWords.length !== 2) {
      throw new Error(`${label} focusWords 必須剛好 2 個`);
    }
    const distractors = requireStrings(page.distractors, `${label} distractors`, 2);
    if (new Set(distractors).size !== distractors.length) {
      throw new Error(`${label} distractors 不可重複`);
    }
    if (new Set(focusWords).size !== focusWords.length || focusWords.some((w) => distractors.includes(w))) {
      throw new Error(`${label} focusWords 不可重複，亦不可同 distractors 重複`);
    }
    let prevEnd = 0;
    for (const word of focusWords) {
      const at = page.sentence.indexOf(word);
      if (at < 0) throw new Error(`${label} focusWord「${word}」冇出現喺句子`);
      if (page.sentence.indexOf(word, at + 1) !== -1) {
        throw new Error(`${label} focusWord「${word}」喺句子出現超過一次，會令空格有歧義`);
      }
      if (at < prevEnd) {
        throw new Error(`${label} focusWords 必須跟句子次序且不可重疊`);
      }
      prevEnd = at + word.length;
    }

    const tiles = page.tiles === undefined ? [page.sentence] : requireStrings(page.tiles, `${label} tiles`, 1);
    if (norm(tiles.join('')) !== norm(page.sentence)) {
      throw new Error(`${label} tiles 拼埋無法重組 sentence`);
    }

    const image = page.image || `assets/family-stories/scenes/${input.id}-p${String(pageNo).padStart(2, '0')}.webp`;
    if (!fs.existsSync(path.join(rootDir, image))) {
      throw new Error(`${label} 缺少插圖：${image}`);
    }

    if (page.dialogue) {
      if (!characters.includes(page.dialogue.speaker)) {
        throw new Error(`${label} dialogue.speaker 必須列喺 characters 內`);
      }
      if (!page.dialogue.text || !/[。！？]$/.test(page.dialogue.text)) {
        throw new Error(`${label} dialogue.text 必須係完整句子`);
      }
    }

    assertWrittenChinese(`${label} sentence`, page.sentence);
    assertWrittenChinese(`${label} tiles`, tiles);
    assertWrittenChinese(`${label} focusWords`, focusWords);
    assertWrittenChinese(`${label} distractors`, distractors);
    if (page.dialogue?.text) assertWrittenChinese(`${label} dialogue`, page.dialogue.text);

    return {
      ...page,
      sentence: page.sentence,
      tiles,
      learn: [...focusWords],
      focusWords: [...focusWords],
      distractors,
      image,
    };
  });

  const extensionWords = [
    ...new Set([
      ...requireStrings(input.extensionWords ?? [], 'extensionWords', 0),
      ...pages.flatMap((p) => p.focusWords.filter((w) => !bookWords.includes(w))),
    ]),
  ];

  assertWrittenChinese('title', input.title);
  assertWrittenChinese('summary', input.summary);
  assertWrittenChinese('extensionWords', extensionWords);

  const allFocusWords = new Set(pages.flatMap((p) => p.focusWords));
  let warmupPairs = input.warmupPairs;
  if (!input.hidden && !input.retired && input.date >= '2026-12-05') {
    if (!Array.isArray(warmupPairs) || warmupPairs.length !== 3) {
      throw new Error('2026-12-05 起嘅新日記必須提供剛好 3 對 warmupPairs');
    }
  }
  if (warmupPairs !== undefined) {
    if (!Array.isArray(warmupPairs) || warmupPairs.length !== 3) {
      throw new Error('warmupPairs 如存在，必須剛好 3 對');
    }
    const seenWarmup = new Set();
    warmupPairs = warmupPairs.map((pair, idx) => {
      const word = String(pair?.word || '');
      const image = String(pair?.image || '');
      if (!allFocusWords.has(word)) throw new Error(`warmupPairs[${idx}]「${word}」必須係該篇某頁 focusWord`);
      if (seenWarmup.has(word)) throw new Error(`warmupPairs 詞「${word}」重複`);
      seenWarmup.add(word);
      if (!image.startsWith(`assets/family-stories/scenes/${input.id}-`) || !fs.existsSync(path.join(rootDir, image))) {
        throw new Error(`warmupPairs[${idx}] 圖片不存在或唔屬本篇：${image}`);
      }
      return { word, image };
    });
  }

  const isHidden = Boolean(input.hidden || input.retired);
  const story = {
    id: input.id,
    date: input.date,
    series: input.series || '卡卡日記',
    title: input.title,
    place: input.place,
    characters,
    sourceBooks,
    bookWords,
    extensionWords,
    summary: input.summary,
  };
  if (input.hidden !== undefined) story.hidden = Boolean(input.hidden);
  if (input.retired !== undefined) story.retired = Boolean(input.retired);
  if (input.artNote) {
    assertWrittenChinese('artNote', input.artNote);
    story.artNote = input.artNote;
  }
  if (warmupPairs) story.warmupPairs = warmupPairs;

  if (!isHidden && !input.legacyCantoneseOnly) {
    story.readAloudDefault = input.readAloudDefault || 'mandarin';
    if (story.readAloudDefault !== 'mandarin') {
      throw new Error('readAloudDefault 只可以係 mandarin');
    }
    if (!input.writeWords || typeof input.writeWords !== 'object' || Array.isArray(input.writeWords)) {
      throw new Error('可玩故事必須提供 writeWords（第 2、4、6 頁各 1 個兩字學詞）');
    }
    const normalizedWriteWords = {};
    const keys = Object.keys(input.writeWords).map(Number).sort((a, b) => a - b);
    if (JSON.stringify(keys) !== JSON.stringify(WRITE_PAGES)) {
      throw new Error(`writeWords 頁碼必須剛好係 2、4、6（收到：${keys.join(',')}）`);
    }
    for (const pageNo of WRITE_PAGES) {
      const word = String(input.writeWords[pageNo] ?? input.writeWords[String(pageNo)] ?? '').trim();
      const chars = Array.from(word);
      if (chars.length !== 2) {
        throw new Error(`writeWords 第 ${pageNo} 頁「${word}」必須剛好 2 個字`);
      }
      const page = pages[pageNo - 1];
      if (!page.focusWords.includes(word)) {
        throw new Error(`writeWords 第 ${pageNo} 頁「${word}」必須係該頁學詞（${page.focusWords.join('、')}）`);
      }
      if (!page.sentence.includes(word)) {
        throw new Error(`writeWords 第 ${pageNo} 頁「${word}」冇出現喺該頁句子`);
      }
      normalizedWriteWords[pageNo] = word;
    }
    story.writeWords = normalizedWriteWords;
  } else if (input.legacyCantoneseOnly) {
    story.legacyCantoneseOnly = true;
  }

  story.pages = pages;
  return story;
}

export function appendStoryToManifestSource(manifestSrc, storyObj) {
  const closeIdx = manifestSrc.lastIndexOf('];');
  if (closeIdx < 0) throw new Error('manifest.js 找不到結尾 ];');
  const before = manifestSrc.slice(0, closeIdx).trimEnd();
  const after = manifestSrc.slice(closeIdx);
  const needsComma = before.length > 0 && !before.endsWith('[') && !before.endsWith(',');
  const serialized = JSON.stringify(storyObj, null, 2);
  return `${before}${needsComma ? ',' : ''}\n${serialized}\n${after}`;
}

async function resolveMissingChars(writeWords, existingChars, { offline = false, strokesFile = '' } = {}) {
  if (!writeWords) return { updatedChars: existingChars, added: [] };
  const needed = [...new Set(Object.values(writeWords).flatMap((w) => Array.from(String(w))))];
  const missing = needed.filter((ch) => {
    const entry = existingChars[ch];
    return !entry || !Array.isArray(entry.strokes) || !Array.isArray(entry.medians);
  });
  if (!missing.length) return { updatedChars: existingChars, added: [] };

  let extraBank = {};
  if (strokesFile) {
    extraBank = JSON.parse(fs.readFileSync(strokesFile, 'utf8'));
  }
  const localBank = loadLocalStrokeBanks();
  const updated = { ...existingChars };
  const added = [];
  const unresolved = [];

  for (const ch of missing) {
    if (extraBank[ch]?.strokes && extraBank[ch]?.medians) {
      updated[ch] = pickStrokeFields(extraBank[ch]);
      added.push(`${ch}(strokes-file)`);
    } else if (localBank[ch]) {
      updated[ch] = localBank[ch];
      added.push(`${ch}(local)`);
    } else if (!offline) {
      try {
        updated[ch] = await fetchHanziStroke(ch);
        added.push(`${ch}(hanzi-writer-data)`);
      } catch (err) {
        unresolved.push(`${ch}: ${err.message}`);
      }
    } else {
      unresolved.push(`${ch}: 離線模式且本機字庫未收錄`);
    }
  }

  if (unresolved.length) {
    throw new Error(`以下寫字字元缺少筆畫資料（未修改任何檔案）：\n  - ${unresolved.join('\n  - ')}`);
  }
  return { updatedChars: updated, added };
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes('--compact-chars')) {
    const chars = loadWriteChars(WRITE_CHARS_PATH);
    const out = formatWriteCharsJs(chars);
    fs.writeFileSync(WRITE_CHARS_PATH, out, 'utf8');
    console.log(`add-family-story: compacted xiamen-write-chars.js (${Object.keys(chars).length} chars, ${out.split('\n').length} lines, ${Buffer.byteLength(out, 'utf8')} bytes)`);
    return;
  }

  let inputFile = '';
  let dryRun = false;
  let offline = false;
  let strokesFile = '';
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === '--dry-run') dryRun = true;
    else if (arg === '--offline') offline = true;
    else if (arg === '--strokes-file') strokesFile = args[++i] || '';
    else if (!arg.startsWith('-')) inputFile = arg;
  }

  if (!inputFile) {
    console.error('用法：node scripts/add-family-story.mjs <story.json> [--dry-run] [--offline] [--strokes-file <extra.json>]');
    console.error('      node scripts/add-family-story.mjs --compact-chars');
    process.exit(1);
  }

  const input = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  const { src: manifestSrc, stories } = loadManifestStories(MANIFEST_PATH);
  const story = normalizeAndValidateStory(input, stories, ROOT);
  const existingChars = loadWriteChars(WRITE_CHARS_PATH);
  const { updatedChars, added } = await resolveMissingChars(story.writeWords, existingChars, { offline, strokesFile });

  if (dryRun) {
    console.log(`DRY-RUN OK: ${story.id} (${story.date}, ${story.pages.length} 頁)`);
    console.log(`寫字詞：${story.writeWords ? JSON.stringify(story.writeWords) : '(無)'}`);
    console.log(`需補筆畫：${added.length ? added.join(', ') : '0 字（全部已存在於字庫）'}`);
    return;
  }

  const nextManifest = appendStoryToManifestSource(manifestSrc, story);
  fs.writeFileSync(MANIFEST_PATH, nextManifest, 'utf8');
  if (added.length) {
    fs.writeFileSync(WRITE_CHARS_PATH, formatWriteCharsJs(updatedChars), 'utf8');
  }
  console.log(`ADDED: ${story.id} (${story.date}, ${story.pages.length} 頁) → data/family-stories/manifest.js`);
  console.log(`筆畫字庫：${added.length ? `新增 ${added.join(', ')}` : '全部 6 字已齊，無需改動 xiamen-write-chars.js'}`);
  console.log('下一步：執行 python3 scripts/verify-changed.py');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  main().catch((err) => {
    console.error(`add-family-story ERROR: ${err.message}`);
    process.exit(1);
  });
}
