// 서버 없이 dist/index.html 을 바로 열고 모든 장 · 동작을 넘기며 DOM 으로 잰다(화면 캡처 없음).
// 문제: 안전 여백 밖 · 꼬리표와 겹침 · 잘린 글자 · 카드 밖 글자 · 새어 나온 별표 · 작은 글자 · 못 불러온 그림 · 브라우저 오류
// 사용: npm run build && npm run check   (나란히: -- --vp 0 · --vp 1)
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium } from 'playwright-core';
import { SCRIPT } from '../src/script.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const only = process.argv.includes('--vp') ? Number(process.argv[process.argv.indexOf('--vp') + 1]) : null;
const BASE = pathToFileURL(join(root, process.argv.includes('--dist') ? process.argv[process.argv.indexOf('--dist') + 1] : 'dist', 'index.html')).href;
// --part 0/3: 동작을 셋으로 나눈 첫 묶음만(나란히 돌려 시간을 줄일 때)
const [part, parts] = process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1].split('/').map(Number) : [0, 1];
const VIEWPORTS = [
  { name: '1920×1080', width: 1920, height: 1080 },
  { name: '1280×800', width: 1280, height: 800 },
].filter((_, i) => only === null || i === only);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const problems = new Set();
const notes = new Set();
const errors = [];

function watch(page, who) {
  page.on('pageerror', (e) => errors.push(`${who}: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // 실패한 요청은 아래 response에서 주소와 함께 적는다
    if (m.text().startsWith('Failed to load resource')) return;
    errors.push(`${who}: ${m.text()}`);
  });
  page.on('response', (r) => r.status() >= 400 && errors.push(`${who}: ${r.status()} ${r.url()}`));
  page.on('requestfailed', (r) => !(/\.mp4$/.test(r.url()) && r.failure()?.errorText === 'net::ERR_ABORTED') && errors.push(`${who}: 요청 실패 ${r.url()} (${r.failure()?.errorText})`));
}

/** 지금 장의 글자·그림 위치와 투명도. 변하지 않을 때까지 기다리는 데 쓴다 */
function signature() {
  const slides = document.querySelectorAll('[data-slide]');
  const slide = slides[slides.length - 1];
  if (!slide) return 'none';
  const parts = [slides.length];
  const opacity = (el) => {
    let o = 1;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) o *= Number(getComputedStyle(n).opacity);
    return Math.round(o * 10);
  };
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(t);
    const r = range.getBoundingClientRect();
    parts.push(Math.round(r.left), Math.round(r.top), Math.round(r.width), opacity(t.parentElement));
  }
  for (const img of slide.querySelectorAll('img')) {
    const r = img.getBoundingClientRect();
    parts.push(Math.round(r.left), Math.round(r.top), Math.round(r.width), opacity(img));
  }
  return parts.join(',');
}

async function settle(page) {
  await sleep(900);
  let prev = await page.evaluate(signature);
  for (let i = 0; i < 24; i++) {
    await sleep(250);
    const now = await page.evaluate(signature);
    if (now === prev) return;
    prev = now;
  }
}

/** 지금 장을 잰다(브라우저 안에서 돈다) */
function measure() {
  const canvas = document.querySelector('.deck-canvas');
  const cr = canvas.getBoundingClientRect();
  const rem = cr.width / 120;
  const slides = document.querySelectorAll('[data-slide]');
  const slide = slides[slides.length - 1];
  const at = (b) => `[${Math.round(((b.l - cr.left) / rem) * 16)},${Math.round(((b.t - cr.top) / rem) * 16)}]`;

  const hidden = (el) => {
    let o = 1;
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden') return true;
      o *= Number(cs.opacity);
    }
    return o < 0.15;
  };

  // 넘침을 자르는 조상에 맞춰 보이는 부분만 남긴다. cut이면 일부가 잘려 보인다는 뜻
  const clip = (el, b0) => {
    let b = b0;
    let cut = false;
    for (let n = el.parentElement; n && n !== canvas; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
      const p = n.getBoundingClientRect();
      const nb = { l: Math.max(b.l, p.left), t: Math.max(b.t, p.top), r: Math.min(b.r, p.right), b: Math.min(b.b, p.bottom) };
      if (nb.r - nb.l < 1 || nb.b - nb.t < 1) return { box: null, cut: false };
      if (nb.l > b.l + 2 || nb.t > b.t + 2 || nb.r < b.r - 2 || nb.b < b.b - 2) cut = true;
      b = nb;
    }
    return { box: b, cut };
  };

  const out = { id: slide.dataset.slide, step: Number(slide.dataset.step), outside: [], chrome: [], cut: [], images: [], overlaps: [], leaks: [], small: [] };

  // 글자 크기: 1.2rem 미만은 일부러 작게 둔 표시가 있어야 하고, 1rem 미만은 어디서도 안 된다(고정 요소 포함)
  const sizeCheck = (el, label) => {
    const size = parseFloat(getComputedStyle(el).fontSize) / rem;
    if (size < 0.999) out.small.push(`${label} (${size.toFixed(2)}rem, 1rem 미만)`);
    else if (size < 1.199 && !el.closest('[data-fine-print]')) out.small.push(`${label} (${size.toFixed(2)}rem, 표시 없음)`);
  };

  // 글자는 줄마다 글리프가 차지하는 몸통(위아래 12%를 뺀 높이)으로 잰다
  const inks = [];
  const walker = document.createTreeWalker(slide, NodeFilter.SHOW_TEXT);
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    if (!t.textContent.trim()) continue;
    const el = t.parentElement;
    if (hidden(el)) continue;
    const label = t.textContent.trim().slice(0, 26);
    if (t.textContent.includes('*')) out.leaks.push(label);
    sizeCheck(el, label);
    const range = document.createRange();
    range.selectNodeContents(t);
    for (const r of range.getClientRects()) {
      if (r.width < 2 || r.height < 2) continue;
      const trim = r.height * 0.12;
      const { box, cut } = clip(el, { l: r.left, t: r.top + trim, r: r.right, b: r.bottom - trim });
      if (box) inks.push({ el, box, cut, img: false, label });
    }
  }
  for (const img of slide.querySelectorAll('img')) {
    if (hidden(img)) continue;
    const r = img.getBoundingClientRect();
    if (r.width < 2) continue;
    const { box } = clip(img, { l: r.left, t: r.top, r: r.right, b: r.bottom });
    if (box) inks.push({ el: img, box, cut: false, img: true, label: `그림 ${img.getAttribute('alt')}` });
  }

  // 글자 한가운데를 다른 그림 · 상자가 덮고 있으면 안 된다(누르기를 막아 둔 층도 보이게 잠깐 푼다)
  const free = document.createElement('style');
  free.textContent = '* { pointer-events: auto !important; }';
  document.head.append(free);
  const bleedOn = slide.querySelector('[data-bleed]'); // 화면을 덮는 장면이 떠 있으면 그 아래 깔린 앞 장면은 보지 않는다
  for (const k of inks) {
    if (k.img || (bleedOn && !bleedOn.contains(k.el))) continue;
    for (const f of [0.06, 0.28, 0.5, 0.72, 0.94]) {
      const top = document.elementsFromPoint(k.box.l + (k.box.r - k.box.l) * f, (k.box.t + k.box.b) / 2).find((e) => {
        if (e === k.el || e.contains(k.el) || k.el.contains(e)) return true;
        return !hidden(e) && (e.tagName === 'IMG' || !/^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(e).backgroundColor));
      });
      if (top && !top.contains(k.el) && !k.el.contains(top)) {
        out.cut.push(`가려짐: ${k.label}`);
        break;
      }
    }
  }
  free.remove();
  const S = 2 * rem;
  for (const k of inks) {
    const b = k.box;
    const bleed = k.img && k.el.closest('[data-bleed]'); // 일부러 화면을 가득 채운 그림
    if (!bleed && (b.l < cr.left + S - 1 || b.t < cr.top + S - 1 || b.r > cr.right - S + 1 || b.b > cr.bottom - S + 1)) out.outside.push(`${k.label} ${at(b)}`);
    if (k.cut) out.cut.push(k.label);
    // 글자가 자기를 담은 카드(바탕색 있는 상자) 밖으로 삐져나오면 안 된다. 일부러 띄운 것(absolute)은 뺀다
    if (k.img || k.el.closest('[data-overlay]')) continue;
    for (let n = k.el; n && n !== slide; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.backgroundColor !== 'transparent' && !/[,/]\s*0\)$/.test(cs.backgroundColor)) {
        const p = n.getBoundingClientRect();
        if (b.l < p.left - 1 || b.r > p.right + 1 || b.t < p.top - 1 || b.b > p.bottom + 1) out.cut.push(`상자 밖으로 나감: ${k.label}`);
        break;
      }
      if (cs.position === 'absolute' || cs.position === 'fixed') break;
    }
  }
  for (const el of slide.querySelectorAll('.truncate, [class*="line-clamp"]')) {
    if (hidden(el)) continue;
    const over = el.classList.contains('truncate') ? el.scrollWidth > el.clientWidth + 1 : el.scrollHeight > el.clientHeight + 1;
    if (over) out.cut.push(el.textContent.trim().slice(0, 26));
  }

  const hit = (a, b, m = 3) => Math.min(a.r, b.r) - Math.max(a.l, b.l) > m && Math.min(a.b, b.b) - Math.max(a.t, b.t) > m;
  const chromeEls = [...canvas.querySelectorAll('[data-chrome]')].filter((c) => !c.closest('[data-slide]') && !hidden(c));
  const chrome = chromeEls.map((c) => {
    const r = c.getBoundingClientRect();
    return { name: c.dataset.chrome, box: { l: r.left, t: r.top, r: r.right, b: r.bottom } };
  });
  for (const k of inks) for (const c of chrome) if (hit(k.box, c.box, 1)) out.chrome.push(`${c.name} ↔ ${k.label}`);
  for (const c of chromeEls) {
    const w = document.createTreeWalker(c, NodeFilter.SHOW_TEXT);
    for (let t = w.nextNode(); t; t = w.nextNode()) if (t.textContent.trim() && !hidden(t.parentElement)) sizeCheck(t.parentElement, `${c.dataset.chrome}: ${t.textContent.trim().slice(0, 20)}`);
  }

  // 바탕색이 있는 상자(카드 · 알약)도 고정 요소와 겹치거나 안전 여백을 넘으면 안 된다(글자는 안 겹쳐도 상자가 띠를 덮는 일이 있었다)
  for (const el of slide.querySelectorAll('*')) {
    if (el.closest('[data-overlay]') || hidden(el)) continue;
    const bg = getComputedStyle(el).backgroundColor;
    if (!bg || bg === 'transparent' || /,\s*0\)$/.test(bg)) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8) continue;
    if (r.width > cr.width * 0.9 && r.height > cr.height * 0.9) continue;
    const { box } = clip(el, { l: r.left, t: r.top, r: r.right, b: r.bottom });
    if (!box) continue;
    const label = `상자 "${(el.textContent || '').trim().slice(0, 18) || el.tagName.toLowerCase()}"`;
    for (const c of chrome) if (hit(box, c.box, 2)) out.chrome.push(`${c.name} ↔ ${label}`);
    if (box.l < cr.left + S - 1 || box.t < cr.top + S - 1 || box.r > cr.right - S + 1 || box.b > cr.bottom - S + 1) out.outside.push(`${label} ${at(box)}`);
  }

  const overlay = (el) => !!el.closest('[data-overlay]');
  for (let i = 0; i < inks.length; i++) {
    for (let j = i + 1; j < inks.length; j++) {
      const a = inks[i];
      const b = inks[j];
      if (a.img && b.img) continue;
      if (a.el === b.el || a.el.contains(b.el) || b.el.contains(a.el)) continue;
      if (overlay(a.el) || overlay(b.el)) continue;
      if (hit(a.box, b.box)) out.overlaps.push(`"${a.label}" ↔ "${b.label}"`);
    }
  }

  for (const img of slide.querySelectorAll('img')) {
    if (!img.complete || img.naturalWidth === 0) out.images.push(img.getAttribute('src'));
  }
  return out;
}


/** 저절로 흘러가는 화면이 있는 동작은 끝날 때까지 더 기다린다 */
const EXTRA = { 'number#2': 5500, 'number#3': 3500, 'auto#0': 6200, 'auto#1': 9200, 'pipe#3': 1200 };

const browser = await chromium.launch({ channel: 'chrome', headless: true });
try {
  await Promise.all(
    VIEWPORTS.map(async (vp) => {
      const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: 'ko-KR' });
      const page = await ctx.newPage();
      watch(page, vp.name);
      const all = SCRIPT.flatMap((p, n) => p.say.map((_, i) => ({ key: `${p.id}#${i}`, hash: `#/${n + 1}/${i + 1}` })));
      const mine = all.slice(Math.floor((all.length * part) / parts), Math.floor((all.length * (part + 1)) / parts));
      const want = mine.map((m) => m.key);
      await page.goto(BASE + mine[0].hash);
      await page.waitForSelector('[data-slide]');
      for (const key of want) {
        await sleep(EXTRA[key] ?? 0);
        await settle(page);
        const r = await page.evaluate(measure);
        const got = `${r.id}#${r.step}`;
        if (got !== key) problems.add(`${vp.name}: ${key} 차례에 ${got} 이 보임`);
        for (const [k, name] of [['outside', '여백 밖'], ['chrome', '꼬리표와 겹침'], ['cut', '잘림'], ['leaks', '별표'], ['small', '작은 글자'], ['images', '그림 없음']]) for (const o of r[k]) problems.add(`${vp.name} ${key} ${name}: ${o}`);
        for (const o of r.overlaps) notes.add(`${key} 겹침 ${o}`);
        await page.keyboard.press('ArrowRight');
      }
      const font = await page.evaluate(async () => (await document.fonts.ready, [...document.fonts].some((f) => f.family.includes('Pretendard') && f.status === 'loaded')));
      if (!font) problems.add(`${vp.name}: 글꼴을 못 불러옴`);
      if (vp.width === 1920 && part === parts - 1) {
        const where = () => page.evaluate(() => location.hash);
        const [presenter] = await Promise.all([ctx.waitForEvent('page'), page.keyboard.press('p')]);
        watch(presenter, '발표자');
        await presenter.waitForSelector('text=메모');
        await sleep(500);
        await presenter.keyboard.press('ArrowLeft');
        await sleep(900);
        const back = all[all.length - 2].hash;
        if ((await where()) !== back) problems.add(`발표자 창에서 넘겨도 청중 화면이 안 따라옴 (${await where()})`);
        else console.log('  ✓ 발표자 창과 같이 넘어감');
      }
      console.log(`  ✓ ${vp.name}: 동작 ${want.length}개`);
    }),
  );
} finally {
  await browser.close();
}
console.log(`문제 ${problems.size}건 · 브라우저 오류 ${errors.length}건 · 참고 ${notes.size}건`);
for (const p of problems) console.log(`  ✗ ${p}`);
for (const e of new Set(errors)) console.log(`  ! ${e}`);
for (const n of notes) console.log(`  · ${n}`);
process.exitCode = problems.size || errors.length ? 1 : 0;
