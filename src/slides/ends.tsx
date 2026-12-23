// 표지와 마무리

import { AnimatePresence, motion } from 'motion/react';
import { asset } from '../config';
import type { SlideProps } from '../deck/types';
import { Reveal, Words } from '../ui/motion';
import { Body, Step, Title } from './kit';

function Logos() {
  return (
    <div className="inline-flex items-center gap-[2.4rem] rounded-[1.4rem] bg-white px-[2.4rem] py-[1.4rem]">
      <img src={asset('logo/yonam.png')} alt="연암공과대학교" className="h-[3.2rem] w-auto" />
      <span className="h-[2.8rem] w-[0.15rem] bg-black/15" />
      <img src={asset('logo/ktl.png')} alt="한국산업기술시험원" className="h-[3.4rem] w-auto" />
    </div>
  );
}

export function CoverSlide() {
  return (
    <div className="absolute inset-0 flex flex-col justify-center px-[10rem]">
      <Reveal delay={0.2}>
        <p className="text-[2.6rem] font-bold text-accent">2026 캡스톤디자인</p>
      </Reveal>
      <h1 className="mt-[1rem] text-[15rem] leading-[1.1] font-extrabold tracking-[-0.05em]">
        <Words text="Dr-Link" delay={0.3} />
      </h1>
      <Reveal delay={0.7}>
        <p className="mt-[1.6rem] text-[3.6rem] leading-[1.4] font-bold">손으로 옮겨 적던 시험 기록을, 노트북 안의 AI로</p>
      </Reveal>
      <Reveal delay={0.95} className="mt-[5rem]">
        <Logos />
      </Reveal>
    </div>
  );
}

const USED = [
  { src: 'flow/use_sampling.jpg', t: '시료채취 · 먼지', s: '사진을 넣으면 엑셀까지' },
  { src: 'flow/use_flow.jpg', t: '유속계', s: 'CSV를 넣으면 서류까지' },
];
/** 넓혀 갈 수 있는 곳 ① 기기 숫자를 옮겨 적는 일. d = 24칸 선 그림 */
const WRITE = [
  { t: '공장', s: '설비 계기판 점검표', d: 'M3 21V10l6 4v-4l6 4V4h6v17zM7 17.5h2M12 17.5h2M17 17.5h1' },
  { t: '병원', s: '검사 기기 결과 기록', d: 'M4 21V6h16v15zM12 9v6M9 12h6M9 21v-3h6v3M8 6V3h8v3' },
  { t: '연구실', s: '측정기 실험 기록', d: 'M9 3h6M10 3v6L4.5 19a1.4 1.4 0 0 0 1.2 2h12.6a1.4 1.4 0 0 0 1.2-2L14 9V3M7.5 15h9' },
  { t: '건설 현장', s: '계측기 안전 기록', d: 'M3 18h18M5 18v-3a7 7 0 0 1 14 0v3M10 8.4V5h4v3.4M10 5v7M14 5v7' },
  { t: '시설 관리', s: '전기 · 수도 검침', d: 'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18zM12 13l4-4M7 13a5 5 0 0 1 5-5M9 17h6' },
  { t: '환경 측정소', s: '측정 장비 점검 기록', d: 'M3 9h11a3 3 0 1 0-3-3M3 13h15a3 3 0 1 1-3 3M3 17h7a2 2 0 1 1-2 2' },
];
/** ② 자료를 밖으로 내보낼 수 없는 곳 */
const CLOSED = [
  { t: '병원', s: '환자 정보' },
  { t: '국방', s: '군사 자료' },
  { t: '금융', s: '고객 정보' },
  { t: '공공기관', s: '내부 문서' },
];

function Line({ d, className }: { d: string; className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function NextSlide({ step }: SlideProps) {
  return (
    <Body className="flex flex-col">
      <AnimatePresence mode="wait" initial={false}>
        {step === 0 ? (
          <motion.div key="write" className="flex h-full flex-col" exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Title text="숫자를 보고 *옮겨 적는 곳*이라면 어디든" className="text-[5.2rem]" />
            <div className="my-auto grid grid-cols-3 gap-[2rem]">
              {WRITE.map((w, i) => (
                <Step key={w.t} on delay={0.35 + i * 0.13} className="flex h-[17rem] items-center gap-[2.2rem] rounded-[2rem] bg-surface px-[2.6rem] ring-1 ring-white/10">
                  <Line d={w.d} className="h-[7rem] w-[7rem] text-accent" />
                  <div>
                    <p className="text-[3.2rem] leading-[1.25] font-extrabold whitespace-nowrap">{w.t}</p>
                    <p className="mt-[0.4rem] text-[1.9rem] font-semibold whitespace-nowrap text-sub">{w.s}</p>
                  </div>
                </Step>
              ))}
            </div>
          </motion.div>
        ) : step === 1 ? (
          <motion.div key="closed" className="flex h-full flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <Title text="자료를 *못 내보내는 곳*에도 들어갈 수 있습니다" className="text-[5.2rem]" />
            <div className="my-auto flex flex-col gap-[2.4rem]">
              <div className="grid grid-cols-4 gap-[2rem]">
                {CLOSED.map((c, i) => (
                  <Step key={c.t} on delay={0.35 + i * 0.13} className="flex h-[22rem] flex-col items-center justify-center rounded-[2rem] bg-surface ring-1 ring-white/10">
                    <Line d="M6 11h12v9H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3M12 14.5v2" className="h-[6rem] w-[6rem] text-sub" />
                    <p className="mt-[1.2rem] text-[3.4rem] font-extrabold">{c.t}</p>
                    <p className="text-[2rem] font-semibold text-sub">{c.s}</p>
                  </Step>
                ))}
              </div>
              <Step on delay={1.4} className="flex h-[9rem] items-center justify-center rounded-[2rem] bg-accent text-[3.2rem] font-extrabold text-night">
                자료는 그 자리에, AI가 노트북 안으로
              </Step>
            </div>
          </motion.div>
        ) : (
          <motion.div key="used" className="flex h-full flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4 }}>
            <Title text="KTL 두 연구원님의 업무에서 *지금도 쓰이고 있습니다*" className="text-[5rem]" />
            <div className="my-auto grid grid-cols-2 gap-[3rem]">
              {USED.map((u, i) => (
                <Step key={u.t} on delay={0.35 + i * 0.2} className="overflow-hidden rounded-[1.8rem] bg-surface ring-[0.2rem] ring-accent/50">
                  <img src={asset(u.src)} alt={`${u.t} 프로그램 실제 화면`} className="w-full" style={{ aspectRatio: '16 / 9' }} draggable={false} />
                  <p className="flex items-baseline justify-between px-[2rem] py-[1.4rem] text-[2.6rem] font-extrabold">
                    {u.t}
                    <span className="text-[1.9rem] font-semibold text-sub">{u.s}</span>
                  </p>
                </Step>
              ))}
            </div>
            <Reveal delay={0.9} className="flex items-center justify-between">
              <p className="text-[3rem] font-bold">Dr-Link · 감사합니다</p>
              <Logos />
            </Reveal>
          </motion.div>
        )}
      </AnimatePresence>
    </Body>
  );
}
