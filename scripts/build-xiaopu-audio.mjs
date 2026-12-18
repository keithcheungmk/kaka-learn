#!/usr/bin/env node
/** 生成熊貓小普純普通話錄音（Tingting zh_CN，24k AAC 單聲道 16kHz）。會自動清理過時舊檔。 */
import {mkdirSync, mkdtempSync, statSync, writeFileSync, existsSync, readdirSync, unlinkSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {audioLines, AUDIO_DIR} from '../js/xiaopu-data.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const output = join(root, AUDIO_DIR);
const temp = mkdtempSync(join(tmpdir(), 'xiaopu-'));
const force = process.argv.includes('--force');
mkdirSync(output, {recursive: true});

function run(bin, args) {
  const result = spawnSync(bin, args, {encoding: 'utf8'});
  if (result.status !== 0) throw new Error(`${bin}: ${result.stderr || result.error}`);
  return result.stdout;
}
if (!/^Tingting\s+zh_CN\s/m.test(run('say', ['-v', '?']))) {
  throw new Error('Need macOS Tingting (zh_CN)');
}

const lines = audioLines();
const wanted = new Set(Object.keys(lines).map(id => `${id}.m4a`));
for (const f of readdirSync(output)) {
  if (f.endsWith('.m4a') && !wanted.has(f)) unlinkSync(join(output, f));
}

const manifest = {version: 2, locale: 'zh_CN', voice: 'Tingting', items: []};
for (const [id, text] of Object.entries(lines)) {
  const file = join(output, `${id}.m4a`);
  if (force || !existsSync(file)) {
    const aiff = join(temp, `${id}.aiff`);
    run('say', ['-v', 'Tingting', '-r', '138', '-o', aiff, text]);
    run('ffmpeg', [
      '-hide_banner', '-loglevel', 'error', '-y', '-i', aiff,
      '-af', 'loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.12',
      '-ac', '1', '-ar', '16000', '-c:a', 'aac', '-b:a', '24k',
      '-movflags', '+faststart', file,
    ]);
  }
  const duration = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file]).trim());
  const bytes = statSync(file).size;
  if (!(duration > 0.2 && duration < 12) || bytes > 150000) throw new Error(`Invalid audio ${id}: ${duration}s ${bytes}B`);
  manifest.items.push({id, text, duration: Math.round(duration * 100) / 100, bytes});
}
writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
const totalBytes = manifest.items.reduce((s, it) => s + it.bytes, 0);
console.log(`Built ${manifest.items.length} pure Putonghua clips (${(totalBytes / 1024).toFixed(0)} KB).`);
