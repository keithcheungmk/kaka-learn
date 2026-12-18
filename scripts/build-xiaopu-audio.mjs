#!/usr/bin/env node
/** 生成熊貓小普錄音：普通話 Tingting（zh_CN）、廣東話 Sinji（zh_HK）。需要 macOS say + ffmpeg。 */
import {mkdirSync, mkdtempSync, statSync, writeFileSync, existsSync} from 'node:fs';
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
const voices = run('say', ['-v', '?']);
if (!/^Tingting\s+zh_CN\s/m.test(voices) || !/^Sinji\s+zh_HK\s/m.test(voices)) throw new Error('Need macOS Tingting (zh_CN) and Sinji (zh_HK)');
const VOICE = {mando: ['Tingting', '140'], canto: ['Sinji', '165']};
const manifest = {version: 1, items: []};
for (const [id, {voice, text}] of Object.entries(audioLines())) {
  const file = join(output, `${id}.m4a`);
  if (force || !existsSync(file)) {
    const aiff = join(temp, `${id}.aiff`);
    run('say', ['-v', VOICE[voice][0], '-r', VOICE[voice][1], '-o', aiff, text]);
    run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', aiff, '-af', 'loudnorm=I=-18:TP=-2:LRA=7,apad=pad_dur=0.15', '-ac', '1', '-ar', '24000', '-c:a', 'aac', '-b:a', '48k', '-movflags', '+faststart', file]);
  }
  const duration = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=noprint_wrappers=1:nokey=1', file]).trim());
  if (!(duration > 0.25 && duration < 12) || statSync(file).size > 200000) throw new Error(`Invalid audio ${id}`);
  manifest.items.push({id, voice, text, duration: Math.round(duration * 100) / 100});
}
writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log(`Built ${manifest.items.length} Xiaopu clips.`);
