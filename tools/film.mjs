// 먼저 npm run build:film. 저절로 넘어가는 판(dist-film)을 가짜 시계로 한 프레임씩 구워 이어 도는 영상을 만든다(실시간 녹화가 아니라 떨림 · 빠진 프레임이 없다).
// 두 번째 바퀴를 굽기 때문에 끝 프레임이 첫 프레임으로 그대로 이어진다.
// 사용: node tools/film.mjs [fps=60] [나눠 굽기=5]   ·   node tools/film.mjs --stills 4.2,9 → scratch 에 확인용 그림
import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { LOOP_MS } from '../src/loop.ts';

const root = fileURLToPath(new URL('..', import.meta.url));
const stills = process.argv.includes('--stills') ? process.argv[process.argv.indexOf('--stills') + 1].split(',').map(Number) : null;
const FPS = stills ? 60 : Number(process.argv[2] ?? 60);
const PARTS = stills ? 1 : Number(process.argv[3] ?? 5);
const TOTAL = Math.round((LOOP_MS / 1000) * FPS);
const out = join(root, '영상');
const tmp = join(root, 'node_modules/.film');
mkdirSync(out, { recursive: true });
mkdirSync(tmp, { recursive: true });

/** 페이지의 시계를 바꿔 끼운다: __tick(ms) 만큼만 시간이 흐른다 */
function fakeClock() {
  const realTimeout = window.setTimeout.bind(window);
  let now = 0;
  let id = 1;
  const timers = new Map();
  let frames = new Map();
  const epoch = 1.8e12;
  performance.now = () => now;
  Date.now = () => epoch + now;
  window.setTimeout = (f, ms = 0, ...a) => (timers.set(++id, { at: now + Math.max(0, ms), f, a }), id);
  window.setInterval = (f, ms = 0, ...a) => (timers.set(++id, { at: now + ms, f, a, every: Math.max(1, ms) }), id);
  window.clearTimeout = window.clearInterval = (n) => void timers.delete(n);
  window.requestAnimationFrame = (f) => (frames.set(++id, f), id);
  window.cancelAnimationFrame = (n) => void frames.delete(n);
  delete Element.prototype.animate; // motion 이 브라우저 시계(WAAPI) 대신 위의 시계를 쓰게
  const breathe = () => new Promise((r) => realTimeout(r, 0));
  const css = new Map();
  window.__tick = async (ms) => {
    const until = now + ms;
    for (;;) {
      let first = null;
      for (const [k, t] of timers) if (t.at <= until && (!first || t.at < first[1].at)) first = [k, t];
      if (!first) break;
      const [k, t] = first;
      now = Math.max(now, t.at);
      if (t.every) t.at += t.every;
      else timers.delete(k);
      t.f(...t.a);
      await breathe();
    }
    now = until;
    const run = frames;
    frames = new Map();
    for (const f of run.values()) f(now);
    await breathe();
    await Promise.all([...document.images].map((i) => i.decode().catch(() => undefined)));
    await breathe();
    for (const a of document.getAnimations()) {
      if (!css.has(a)) {
        a.pause();
        css.set(a, now);
      }
      const end = a.effect.getComputedTiming().endTime;
      const at = now - css.get(a);
      if (at >= end) {
        a.finish();
        css.delete(a);
      } else a.currentTime = at;
    }
  };
}

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--disable-gpu'] }) /* 다른 프로그램과 그래픽 카드를 다투다 멈추지 않게 */;

async function open() {
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: 'ko-KR' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => console.log('  ! ', e.message));
  await page.addInitScript(fakeClock);
  await page.goto(`${pathToFileURL(join(root, 'dist-film/index.html')).href}`);
  await page.waitForSelector('[data-slide]');
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  return { page, cdp: await ctx.newCDPSession(page) };
}
const skip = (page, ms) =>
  page.evaluate(async (left) => {
    for (; left > 0; left -= 50) await window.__tick(Math.min(50, left));
  }, ms);
/** 시계가 멈춰 있어 다시 찍어도 같은 그림이다. 못 찍거나 10초 넘게 답이 없으면 다시 찍는다 */
async function shot(cdp) {
  for (let n = 1; ; n++) {
    try {
      const late = new Promise((_, no) => setTimeout(() => no(new Error('10초 넘게 답이 없음')), 10000).unref());
      const r = await Promise.race([cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 96, optimizeForSpeed: true }), late]);
      return Buffer.from(r.data, 'base64');
    } catch (e) {
      if (n >= 6) throw e;
      console.log(`  다시 찍기 ${n}: ${e.message.split('\n')[0]}`);
      await new Promise((ok) => setTimeout(ok, 500 * n));
    }
  }
}
const ff = (args, stdin) => {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: [stdin ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  return { p, done: new Promise((ok, no) => p.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok()))) };
};

if (stills) {
  const { page, cdp } = await open();
  let at = 0;
  for (const s of stills) {
    await skip(page, s * 1000 - at);
    at = s * 1000;
    writeFileSync(join(tmp, `s${String(s).padStart(6, '0')}.jpg`), await shot(cdp));
  }
  console.log(tmp);
} else {
  const files = Array.from({ length: PARTS }, (_, k) => join(tmp, `part${k}.mp4`));
  await Promise.all(
    files.map(async (file, k) => {
      const from = Math.floor((TOTAL * k) / PARTS);
      const to = Math.floor((TOTAL * (k + 1)) / PARTS);
      const { page, cdp } = await open();
      const start = LOOP_MS + (from * 1000) / FPS;
      await skip(page, start - 1000);
      for (let i = 0; i < FPS; i++) await page.evaluate((ms) => window.__tick(ms), 1000 / FPS); // 이음매 앞 1초는 촘촘히
      const enc = ff(['-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'fast', '-threads', '3', '-crf', '15', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', file], true);
      for (let i = from; i < to; i++) {
        if (!enc.p.stdin.write(await shot(cdp))) await new Promise((r) => enc.p.stdin.once('drain', r));
        await page.evaluate((ms) => window.__tick(ms), 1000 / FPS);
      }
      enc.p.stdin.end();
      await enc.done;
      console.log(`  조각 ${k + 1}/${PARTS} · ${to - from}프레임`);
    }),
  );
  const list = join(tmp, 'list.txt');
  writeFileSync(list, files.map((f) => `file '${f.replaceAll('\\', '/')}'`).join('\n'));
  await ff(['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy', '-movflags', '+faststart', join(out, 'Dr-Link_반복재생.mp4')]).done;
  console.log(`${TOTAL}프레임 · ${(LOOP_MS / 1000).toFixed(1)}초`);
}
await browser.close();
