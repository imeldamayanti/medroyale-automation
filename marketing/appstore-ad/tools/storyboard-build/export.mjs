import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

// usage: node export.mjs <out.mp4> [page url, opened with ?still] [duration s]
const PAGE = process.argv[3] || 'file:///Users/imelda/Documents/MedRoyale/web-editor/marketing/appstore-preview/storyboard-appstore/ad-v3.html?still';
const OUT = process.argv[2];
const FPS = 30, DUR = +(process.argv[4] || 26.9), W = 1920, H = 1280;
const CH = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const chrome = spawn(CH, ['--headless=new', '--disable-gpu', '--remote-debugging-port=9333', '--user-data-dir=/tmp/ad-export-profile', `--window-size=${W},${H}`, 'about:blank'], { stdio: 'ignore' });
let list;
for (let i = 0; i < 50; i++) { try { list = await (await fetch('http://127.0.0.1:9333/json')).json(); if (list.find(t => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(list.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => (ws.onopen = r));
let id = 0; const pend = new Map();
ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } };
const send = (method, params = {}) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: PAGE });
for (let i = 0; i < 100; i++) { const r = await send('Runtime.evaluate', { expression: "document.body.dataset.ready==='1'" }); if (r.result.result.value) break; await sleep(200); }
await sleep(500);

const ff = spawn('ffmpeg', ['-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '15', '-preset', 'slow', '-movflags', '+faststart', OUT], { stdio: ['pipe', 'ignore', 'inherit'] });
const N = Math.round(DUR * FPS);
for (let f = 0; f < N; f++) {
  const t = f / FPS;
  await send('Runtime.evaluate', { expression: `(()=>{const s=document.getElementById('scrub');s.value=${t.toFixed(4)};s.oninput();})()` });
  const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 95, clip: { x: 0, y: 0, width: W, height: H, scale: 1 } });
  if (!ff.stdin.write(Buffer.from(r.result.data, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  if (f % 60 === 0) console.log('frame', f, '/', N);
}
ff.stdin.end();
await new Promise(r => ff.on('close', r));
ws.close(); chrome.kill();
console.log('done');
