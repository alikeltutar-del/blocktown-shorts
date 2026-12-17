// Quick stills for review: node tools/check.mjs <story_id> <t1,t2,...|every:1.25> [w=360] [h=640]
// Writes out/<id>/check/tXX.XX.jpg and out/<id>/check/sheet.jpg (13 per row). Look at the sheet before a full render.
import { chromium } from 'playwright';
import { execSync } from 'child_process';
import fs from 'fs';
const [,, sid, times, w = '360', h = '640'] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: +w, height: +h } });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto(`http://localhost:8123/index.html?w=${w}&h=${h}&story=${sid}&aa=0${process.env.TOPQ||''}`);
await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
const D = await p.evaluate(() => window.DURATION);
const T = times.startsWith('every:') ? Array.from({ length: Math.floor(D / +times.slice(6)) }, (_, i) => +(0.4 + i * +times.slice(6)).toFixed(2)).filter(t => t < D) : times.split(',').map(Number);
const dir = `out/${sid}/check`; fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const files = [];
for (const t of T) { const d = await p.evaluate(t => window.renderAt(t), t); const f = `${dir}/t${t.toFixed(2).padStart(5, '0')}.jpg`; fs.writeFileSync(f, Buffer.from(d.split(',')[1], 'base64')); files.push(f); }
await b.close();
const rows = []; for (let i = 0; i < files.length; i += 13) rows.push(files.slice(i, i + 13));
rows.forEach((r, k) => execSync(`ffmpeg -v error -y ${r.map(f => `-i ${f}`).join(' ')} -filter_complex "${r.length > 1 ? `hstack=${r.length}` : 'null'}" ${dir}/row${k}.jpg`));
console.log('rows:', rows.map((_, k) => `${dir}/row${k}.jpg`).join(' '));
