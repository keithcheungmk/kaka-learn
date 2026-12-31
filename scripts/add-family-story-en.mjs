#!/usr/bin/env node
/**
 * Poteto-Mode 英文日記寫入器：讀入單篇或多篇英文故事 JSON，自動校驗粵語人名、P1 長度、
 * 詞庫規則與共用場景圖，並按中文 manifest.js 由舊到新次序自動插入 data/family-stories/manifest-en.js。
 *
 * 用法：
 *   node scripts/add-family-story-en.mjs <story-or-batch.json> [--dry-run] [--update]
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ZH_MANIFEST_PATH = path.join(ROOT, 'data/family-stories/manifest.js');
const EN_MANIFEST_PATH = path.join(ROOT, 'data/family-stories/manifest-en.js');
const EN_HEADER = '/* English Kaka diary stories. Parallel to the Chinese diary shelf; reuses Chinese scene art. */';

const RETIRED_IDS = new Set(['rainbow-umbrella', 'park-kite']);
const WORD_RE = /^[A-Za-z][A-Za-z'-]*$/;
const FORBIDDEN_NAMES = [
  'Heihei', 'heihei', 'HEIHEI', 'Hei-hei',
  'Xiyu', 'xiyu', 'Lele', 'lele', 'Wenwen', 'wenwen',
  'Qianqian', 'qianqian', 'Yangyang', 'yangyang', 'Qiaoqiao', 'qiaoqiao',
  'Chengcheng', 'chengcheng', 'Langlang', 'langlang',
  '禧禧', '卡卡', '蛙蛙', '浠榆',
];

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function lastWordIndex(sentence, word) {
  const re = new RegExp(`\\b${escapeRegExp(word)}\\b`, 'g');
  let last = -1;
  let m;
  while ((m = re.exec(sentence)) !== null) last = m.index;
  return last;
}

function loadManifests() {
  const zhCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(ZH_MANIFEST_PATH, 'utf8'), zhCtx);
  const enCtx = { window: {} };
  vm.runInNewContext(fs.readFileSync(EN_MANIFEST_PATH, 'utf8'), enCtx);
  const zh = zhCtx.window.FAMILY_STORIES || [];
  const en = enCtx.window.FAMILY_STORIES_EN || [];
  const playableZh = zh.filter((s) => !s.hidden && !s.retired);
  const zhById = new Map(playableZh.map((s) => [s.id, s]));
  const zhOrder = new Map(playableZh.map((s, idx) => [s.id, idx]));
  return { zhById, zhOrder, en };
}

function storyTextBlob(story) {
  const parts = [
    story.title, story.place, story.readingPlace, story.series, story.summary,
    ...(story.characters || []),
  ];
  for (const page of story.pages || []) {
    parts.push(page.sentence, ...(page.focusWords || []), ...(page.distractors || []));
    if (page.dialogue) parts.push(page.dialogue.speaker, page.dialogue.text);
  }
  return parts.filter(Boolean).join(' ');
}

export function validateEnStory(input, zhById, rootDir = ROOT) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('輸入必須係英文故事物件');
  }
  const id = String(input.id || '').trim();
  if (!id) throw new Error('缺少 id');
  if (RETIRED_IDS.has(id)) throw new Error(`${id} 屬於退役虛構故事，不可放上英文書架`);

  const source = zhById.get(id);
  if (!source) throw new Error(`${id} 唔係中文 manifest.js 內嘅可玩故事`);

  const story = {
    id,
    title: String(input.title || '').trim(),
    place: String(input.place || '').trim(),
    readingPlace: String(input.readingPlace || '').trim(),
    date: String(input.date || source.date || '').trim(),
    series: String(input.series || 'Karl Diary').trim(),
    characters: Array.isArray(input.characters) ? [...input.characters] : [],
    summary: String(input.summary || '').trim(),
    pages: Array.isArray(input.pages) ? input.pages : [],
  };

  if (!story.title || !story.place || !story.summary) {
    throw new Error(`${id}: 缺少 title / place / summary`);
  }
  if (!story.readingPlace || story.readingPlace.length > 28) {
    throw new Error(`${id}: readingPlace 必須為 1–28 字元（收到 ${JSON.stringify(story.readingPlace)}）`);
  }
  if (source.date && story.date !== source.date) {
    throw new Error(`${id}: date（${story.date}）必須同中文日記（${source.date}）一致`);
  }
  if (story.pages.length !== source.pages.length) {
    throw new Error(`${id}: 頁數（${story.pages.length}）必須同中文日記（${source.pages.length}）一致`);
  }
  if (story.pages.length < 6 || story.pages.length > 12) {
    throw new Error(`${id}: 頁數必須係 6–12 頁`);
  }
  const chars = new Set(story.characters);
  if (!chars.has('Karl')) throw new Error(`${id}: characters 必須包含 Karl`);
  if ((source.characters || []).some((ch) => String(ch).includes('浠榆')) && !chars.has('Heiyu')) {
    throw new Error(`${id}: 中文原篇有浠榆，characters 必須包含 Heiyu`);
  }

  const blob = storyTextBlob(story);
  for (const bad of FORBIDDEN_NAMES) {
    const isCjk = /[^\x00-\x7f]/.test(bad);
    const hit = isCjk ? blob.includes(bad) : new RegExp(`\\b${escapeRegExp(bad)}\\b`).test(blob);
    if (hit) {
      throw new Error(`${id}: 禁止使用「${bad}」，請用香港粵語拼音／正式英文名`);
    }
  }
  if (blob.includes('story-demo')) throw new Error(`${id}: 不可提及 story-demo`);

  story.pages = story.pages.map((page, index) => {
    const pageNo = index + 1;
    const label = `${id} page ${pageNo}`;
    const sentence = String(page?.sentence || '').trim();
    const focusWords = Array.isArray(page?.focusWords) ? page.focusWords.map((w) => String(w).trim()) : [];
    const distractors = Array.isArray(page?.distractors) ? page.distractors.map((w) => String(w).trim()) : [];
    const dialogue = page?.dialogue ? {
      speaker: String(page.dialogue.speaker || '').trim(),
      text: String(page.dialogue.text || '').trim(),
    } : null;

    if (!sentence) throw new Error(`${label}: 缺少 sentence`);
    if (!/[.!?]$/.test(sentence)) throw new Error(`${label}: sentence 必須以英文標點（. ! ?）結尾`);
    const wordCount = sentence.split(/\s+/).length;
    if (wordCount > 32) throw new Error(`${label}: sentence 過長（${wordCount} > 32 words）`);
    if (focusWords.length !== 2) throw new Error(`${label}: focusWords 必須剛好 2 個`);
    if (distractors.length < 2) throw new Error(`${label}: distractors 必須至少 2 個`);
    if (new Set(focusWords).size !== 2 || focusWords.some((w) => distractors.includes(w))) {
      throw new Error(`${label}: focusWords 不可重複，亦不可同 distractors 重複`);
    }
    if (new Set(distractors).size !== distractors.length) {
      throw new Error(`${label}: distractors 不可重複`);
    }
    for (const w of [...focusWords, ...distractors]) {
      if (!w || w.length > 14) throw new Error(`${label}: 詞磚 ${JSON.stringify(w)} 超過 14 字元`);
    }
    const positions = [];
    for (const w of focusWords) {
      if (!WORD_RE.test(w)) throw new Error(`${label}: focusWord ${JSON.stringify(w)} 必須係單一英文詞`);
      const pos = lastWordIndex(sentence, w);
      if (pos < 0) throw new Error(`${label}: focusWord ${JSON.stringify(w)} 冇完整出現喺 sentence`);
      positions.push([pos, pos + w.length, w]);
    }
    if (positions[0][0] >= positions[1][0] || positions[1][0] < positions[0][1]) {
      throw new Error(`${label}: focusWords 必須依句子次序且不可重疊（${focusWords.join(', ')}）`);
    }
    if (!dialogue || !chars.has(dialogue.speaker)) {
      throw new Error(`${label}: dialogue.speaker（${dialogue?.speaker}）必須列於 characters 內`);
    }
    if (!dialogue.text || !/[.!?]["']?$/.test(dialogue.text)) {
      throw new Error(`${label}: dialogue.text 必須係完整英文句子`);
    }

    const artPath = path.join(rootDir, 'assets/family-stories/scenes', `${id}-p${String(pageNo).padStart(2, '0')}.webp`);
    if (!fs.existsSync(artPath)) {
      throw new Error(`${label}: 缺少共用場景圖 ${path.relative(rootDir, artPath)}`);
    }

    return { sentence, focusWords, distractors, dialogue };
  });

  return story;
}

function main() {
  const args = process.argv.slice(2);
  let inputFile = '';
  let dryRun = false;
  let allowUpdate = false;
  for (const arg of args) {
    if (arg === '--dry-run') dryRun = true;
    else if (arg === '--update') allowUpdate = true;
    else if (!arg.startsWith('-')) inputFile = arg;
  }
  if (!inputFile) {
    console.error('用法：node scripts/add-family-story-en.mjs <story-or-batch.json> [--dry-run] [--update]');
    process.exit(1);
  }

  const rawInput = JSON.parse(fs.readFileSync(inputFile, 'utf8'));
  const items = Array.isArray(rawInput) ? rawInput : [rawInput];
  const { zhById, zhOrder, en } = loadManifests();

  const enById = new Map(en.map((s) => [s.id, s]));
  const added = [];
  const updated = [];

  for (const item of items) {
    const validated = validateEnStory(item, zhById, ROOT);
    if (enById.has(validated.id)) {
      if (!allowUpdate) {
        throw new Error(`英文故事 ${validated.id} 已存在於 manifest-en.js（如要更新請加 --update）`);
      }
      updated.push(validated.id);
    } else {
      added.push(validated.id);
    }
    enById.set(validated.id, validated);
  }

  const merged = [...enById.values()].sort((a, b) => {
    const ai = zhOrder.has(a.id) ? zhOrder.get(a.id) : 1e9;
    const bi = zhOrder.has(b.id) ? zhOrder.get(b.id) : 1e9;
    return ai - bi;
  });

  if (dryRun) {
    console.log(`DRY-RUN OK: +${added.length} added (${added.join(', ') || 'none'}), ${updated.length} updated; total=${merged.length}`);
    return;
  }

  const out = `${EN_HEADER}\nwindow.FAMILY_STORIES_EN = ${JSON.stringify(merged, null, 2)};\n`;
  fs.writeFileSync(EN_MANIFEST_PATH, out, 'utf8');
  console.log(`WRITTEN: data/family-stories/manifest-en.js (+${added.length} added, ${updated.length} updated → total ${merged.length} stories)`);
  console.log('下一步：執行 python3 scripts/check-family-stories-en.py && python3 scripts/verify-changed.py');
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  try {
    main();
  } catch (err) {
    console.error(`add-family-story-en ERROR: ${err.message}`);
    process.exit(1);
  }
}
