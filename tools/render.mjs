// Full render: node tools/render.mjs <story_id> [segment indexes comma list]
// Needs: python3 -m http.server 8123 running in the repo root.
import { chromium } from 'playwright';
import { spawn } from 'child_process';
import fs from 'fs';
const [,, sid, onlyArg] = process.argv;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
p.on('pageerror', e => console.log('PAGEERR', e.message));
await p.goto(`http://localhost:8123/index.html?w=1080&h=1920&story=${sid}`);
await p.waitForFunction('window.ready === true', null, { timeout: 120000 });
const S = await p.evaluate(() => window.STORY);
const segs = S.SEGMENTS || Array.from({ length: Math.ceil(S.DURATION / 6) + 1 }, (_, i) => Math.min(S.DURATION, i * 6));
const only = onlyArg ? onlyArg.split(',').map(Number) : segs.slice(0, -1).map((_, i) => i);
const dir = `out/${sid}/seg`; fs.mkdirSync(dir, { recursive: true });
for (const si of only) {
  const f0 = Math.round(segs[si] * 30), f1 = Math.round(segs[si + 1] * 30);
  const tmp = `${dir}/s${String(si).padStart(2, '0')}.tmp.mp4`, fin = tmp.replace('.tmp', '');
  const ff = spawn('ffmpeg', ['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-framerate','30','-i','-','-c:v','libx264','-crf','20','-preset','veryfast','-pix_fmt','yuv420p','-r','30',tmp]);
  const st = Date.now();
  for (let f = f0; f < f1; f++) {
    const d = await p.evaluate(t => window.renderAt(t, .93), f / 30);
    if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); const code = await new Promise(r => ff.on('close', r));
  if (code === 0) fs.renameSync(tmp, fin);
  console.log('seg', si, f1 - f0, 'frames', ((Date.now() - st) / 1000).toFixed(0), 's code', code);
}
await b.close();
