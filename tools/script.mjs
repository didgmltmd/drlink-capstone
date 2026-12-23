// src/script.ts → 대본.md (읽는 시간도 같이 센다)
import { writeFileSync } from 'node:fs';
import { SCRIPT } from '../src/script.ts';
const RATE = 5.2; // 1초에 읽는 글자(공백 제외). 또박또박 말하는 빠르기
const len = (s) => s.replace(/\s/g, '').length;
let total = 0;
let clicks = -1;
const body = SCRIPT.map((p, i) => {
  const sec = p.say.reduce((n, s) => n + len(s), 0) / RATE + p.say.length * 0.8;
  total += sec;
  const lines = p.say.map((s) => `${++clicks ? '▶ ' : ''}${s}`).join('\n\n');
  return `## ${i + 1}. ${p.title} (약 ${Math.round(sec)}초)\n\n${lines}\n`;
}).join('\n');
const mmss = `${Math.floor(total / 60)}분 ${Math.round(total % 60)}초`;
writeFileSync(new URL('../대본.md', import.meta.url), `# Dr-Link 캡스톤디자인 발표 대본\n\n읽는 시간 약 ${mmss} · ▶ 는 클리커 한 번(모두 ${clicks}번)\n\n${body}`);
console.log(mmss, '· 클릭', clicks);
