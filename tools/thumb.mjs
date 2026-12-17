// Cover image: node tools/thumb.mjs <story_id> [json opts] [out=out/<id>/cover.jpg]  (story must export thumb(o))
import { chromium } from 'playwright';
import fs from 'fs';
const [,, sid, opts = '{}', outArg] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto(`http://localhost:8123/index.html?w=1080&h=1920&story=${sid}`);
await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
const d = await p.evaluate(o => window.storyThumb(o), JSON.parse(opts));
const out = outArg || `out/${sid}/cover.jpg`; fs.mkdirSync(out.replace(/\/[^/]+$/, ''), { recursive: true });
fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64')); console.log(out);
await b.close();
