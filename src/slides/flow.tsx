// 이야기 2 · 유속계: CSV 6개 → 성적서 · 시험일지 → 파일만 넣으면 자동 작성

import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { asset } from '../config';
import type { SlideProps } from '../deck/types';
import { CountUp, EASE, SwapImage } from '../ui/motion';
import FILES from './csv.json';
import { Body, Step, Title } from './kit';

const TOTAL = FILES.reduce((n, f) => n + f.numbers, 0);

export function CsvSlide({ step }: SlideProps) {
  const on = step >= 1;
  return (
    <Body className="flex flex-col">
      <div className="relative h-[7rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={on ? 'b' : 'a'} className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Title text={on ? '시험 한 번에 *CSV 파일 여섯 개*' : '굴뚝 가스의 속도를 재는 *유속계*'} className="text-[5.2rem]" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-auto grid grid-cols-[30rem_1fr] items-center gap-[3.4rem]">
        <Step on delay={0.25} className="flex flex-col gap-[2rem]">
          <motion.img
            src={asset('flow/flowmeter.jpg')}
            alt="시험하는 유속계 실제 사진"
            className="h-[30rem] w-full rounded-[2rem] object-cover ring-1 ring-white/15"
            draggable={false}
            initial={{ x: '37rem', y: '5rem', scale: 1.4 }}
            animate={on ? { x: '0rem', y: '0rem', scale: 1 } : { x: '37rem', y: '5rem', scale: 1.4 }}
            transition={{ duration: 0.8, ease: EASE }}
          />
          <Step on={on} delay={0.9}>
            <p className="text-[2rem] font-bold text-sub">파일 속 숫자</p>
            <p className="text-[6.4rem] leading-[1.1] font-extrabold tracking-[-0.03em] text-accent">
              <CountUp to={TOTAL} show={on} delay={0.9} />
              <span className="ml-[0.5rem] text-[3rem] text-ink">개</span>
            </p>
          </Step>
        </Step>
        <div className="grid grid-cols-3 gap-[1.4rem]">
          {FILES.map((f, i) => (
            <Step key={f.t + f.s} on={on} delay={0.1 + i * 0.12} y={40} className="overflow-hidden rounded-[1.4rem] bg-white text-night">
              <p className="flex h-[4.2rem] items-center gap-[0.9rem] bg-[#1d6f42] px-[1.4rem] text-[1.8rem] font-extrabold whitespace-nowrap text-white">
                CSV
                <span className="font-bold">
                  {f.t} {f.s}
                </span>
              </p>
              <div data-fine-print className="px-[1rem] py-[0.8rem]">
                {f.rows.map((r, j) => (
                  <p key={j} className="grid h-[1.75rem] grid-cols-4 items-center text-right text-[1.1rem] font-medium text-black/70 tabular-nums">
                    {r.slice(0, 4).map((c, k) => (
                      <span key={k}>{c}</span>
                    ))}
                  </p>
                ))}
              </div>
            </Step>
          ))}
        </div>
      </div>
    </Body>
  );
}

function Papers({ kind, n, h, alt }: { kind: string; n: number; h: number; alt: string }) {
  const w = (h * 1191) / 1684;
  const gap = n === 3 ? 0.5 : 0.36;
  return (
    <div className="relative" style={{ height: `${h}rem`, width: `${w * (1 + gap * (n - 1))}rem` }}>
      {Array.from({ length: n }, (_, i) => (
        <motion.img
          key={i}
          src={asset(`doc/${kind}${i + 1}.jpg`)}
          alt={`${alt} ${i + 1}쪽`}
          draggable={false}
          className="absolute top-0 h-full rounded-[0.6rem] shadow-[0_1.4rem_3rem_rgb(0_0_0/0.5)]"
          style={{ zIndex: n - i, width: `${w}rem` }}
          initial={{ left: 0 }}
          animate={{ left: `${w * gap * i}rem` }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.5 }}
        />
      ))}
    </div>
  );
}

export function PaperSlide({ step }: SlideProps) {
  return (
    <Body className="flex flex-col">
      <Title text="이 숫자로 *성적서와 시험일지*를 직접 썼습니다" className="text-[5rem]" />
      <div className="mt-auto flex items-end justify-between">
        <Step on delay={0.3}>
          <p className="mb-[1.4rem] text-[2.6rem] font-extrabold">성적서</p>
          <Papers kind="report" n={3} h={31.5} alt="성적서" />
        </Step>
        <Step on={step >= 1}>
          <p className="mb-[1.4rem] text-[2.6rem] font-extrabold">시험일지</p>
          {step >= 1 ? <Papers kind="journal" n={4} h={31.5} alt="시험일지" /> : <div style={{ height: '31.5rem' }} />}
        </Step>
      </div>
      <Step on={step >= 2} className="mt-[2.2rem] flex h-[5.6rem] items-center justify-center gap-[1.4rem] rounded-[1.6rem] bg-[#3a1626] text-[2.3rem] font-extrabold ring-[0.2rem] ring-x">
        시험 서류라서 <span className="text-x">외부 AI에 올릴 수 없습니다</span>
      </Step>
    </Body>
  );
}

interface Frame {
  img: string;
  ms?: number;
}
const RUNS: { t: string; s: string; frames: Frame[] }[] = [
  { t: 'CSV 6개 넣기', s: '계산하고 판정까지', frames: [{ img: 'c0_wait', ms: 2300 }, ...[1, 2, 3, 4, 5].map((n) => ({ img: `c${n}_in`, ms: 720 })), { img: 'c6_in' }] },
  { t: '서류 만들기', s: '성적서 → 시험일지', frames: [{ img: 'd0_start', ms: 900 }, { img: 'd1_make_1', ms: 900 }, { img: 'd1_make_2', ms: 3000 }, { img: 'd1_make_3', ms: 1200 }, { img: 'd3_journal' }] },
];
/** 여섯 파일이 들어갈 칸의 자리(%) */
const SLOT = [28.4, 31.8, 35.1].flatMap((y) => [17.4, 23].map((x) => ({ x, y })));

/** CSV 여섯 개가 아래에 놓였다가 하나씩 날아가 왼쪽 표의 제 칸에 들어간다 */
function CsvDrop({ landed }: { landed: number }) {
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0 }}>
      {FILES.map((f, i) => {
        const home = { left: `${31 + i * 11.2}%`, top: '74%' };
        const c = SLOT[i];
        const fly = landed === i ? 'next' : landed > i ? 'in' : 'wait';
        return (
          <motion.div
            key={f.t + f.s}
            className="absolute flex flex-col items-center justify-center rounded-[0.8rem] bg-white text-night shadow-[0_0.8rem_1.8rem_rgb(0_0_0/0.45)] ring-1 ring-black/10"
            style={{ width: '10.4%', height: '13%' }}
            initial={{ ...home, opacity: 0, scale: 0.7 }}
            animate={fly === 'wait' ? { ...home, opacity: 1, scale: 1 } : { left: `${c.x - 5.2}%`, top: `${c.y - 6.5}%`, scale: 0.28, opacity: fly === 'next' ? 1 : 0 }}
            transition={fly === 'wait' ? { duration: 0.4, ease: EASE, delay: 0.7 + i * 0.09 } : fly === 'next' ? { duration: 0.62, ease: [0.5, 0, 0.2, 1], delay: i === 0 ? 1.65 : 0.08 } : { duration: 0.15 }}
          >
            <span className="rounded-[0.3rem] bg-[#1d6f42] px-[0.7rem] text-[1.4rem] font-extrabold text-white">CSV</span>
            <span className="mt-[0.4rem] text-[1.5rem] leading-none font-extrabold whitespace-nowrap">
              {f.t} {f.s}
            </span>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

/** 만들어지는 쪽을 덮은 흰 종이가 위에서 아래로 걷히며 내용이 채워진다(백분율 자리) */
function PageFill({ xs, w, top, height }: { xs: number[]; w: number; top: number; height: number }) {
  return (
    <>
      {xs.map((x, i) => (
        <div key={x} className="absolute overflow-hidden" style={{ left: `${x}%`, width: `${w}%`, top: `${top}%`, height: `${height}%` }}>
          <motion.div className="absolute inset-0 bg-white" initial={{ y: '0%' }} animate={{ y: '101%' }} transition={{ duration: 1.5, ease: 'linear', delay: 0.2 + i * 0.35 }}>
            <motion.span className="absolute inset-x-0 top-0 h-[0.35rem] bg-accent" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 0.2, delay: 1.6 + i * 0.35 }} />
          </motion.div>
        </div>
      ))}
    </>
  );
}

/** 실제 프로그램 화면이 저절로 흘러간다. 되돌아가면 그 단계의 마지막 모습 */
function Play({ at }: { at: number }) {
  const prev = useRef(at);
  const [now, setNow] = useState({ run: at, i: 0 });
  useEffect(() => {
    const from = prev.current;
    prev.current = at;
    if (at !== from) setNow({ run: at, i: at < from ? RUNS[at].frames.length - 1 : 0 });
  }, [at]);
  const frame = RUNS[now.run].frames[now.i];
  useEffect(() => {
    if (!frame.ms) return;
    const t = window.setTimeout(() => setNow((n) => ({ ...n, i: n.i + 1 })), frame.ms);
    return () => window.clearTimeout(t);
  }, [frame]);
  return (
    <div className="relative overflow-hidden rounded-[1.4rem] bg-white ring-1 ring-white/15" style={{ aspectRatio: '16 / 9' }}>
      <SwapImage src={asset(`flow/${frame.img}.jpg`)} alt="유속계 프로그램 실제 화면" duration={0.35} />
      <div data-overlay className="pointer-events-none absolute inset-0">
        <AnimatePresence>{now.run === 0 && <CsvDrop key="csv" landed={now.i} />}</AnimatePresence>
        {frame.img === 'd1_make_2' && <PageFill key="r" xs={[16.8, 42.9, 69]} w={25.1} top={27.9} height={62.9} />}
        {frame.img === 'd3_journal' && <PageFill key="j" xs={[13.4, 34.7, 55.9, 77.2]} w={20.4} top={39.9} height={50.9} />}
      </div>
    </div>
  );
}

/** 화면 속 결과를 멀리서도 보이게 크게. at = 화면에서 그 결과가 나오는 때(초) */
const OUTCOME = [
  { s: '세 시험 모두', t: '적합', at: 6 },
  { s: '연구원님 엑셀과', t: '14칸 일치', at: 8.7 },
];

export function AutoSlide({ step }: SlideProps) {
  return (
    <Body tight className="flex flex-col">
      <Title text="CSV 여섯 개만 넣으면 *서류까지 자동으로*" className="text-[4.6rem]" />
      <div className="mt-auto grid grid-cols-[82rem_1fr] items-center gap-[2.2rem]">
        <Step on delay={0.2}>
          <Play at={step} />
        </Step>
        <div className="flex flex-col gap-[1.6rem]">
          {RUNS.map((r, i) => (
            <div key={r.t} className={`flex h-[11rem] flex-col justify-center rounded-[1.6rem] px-[1.7rem] transition-all duration-300 ${i === step ? 'bg-accent/15 ring-[0.2rem] ring-accent' : 'bg-surface opacity-55'}`}>
              <p className="text-[2.2rem] leading-[1.25] font-extrabold whitespace-nowrap">{r.t}</p>
              <p className="mt-[0.4rem] text-[1.6rem] font-semibold whitespace-nowrap text-sub">{r.s}</p>
            </div>
          ))}
          <div className="relative h-[12rem]">
            {OUTCOME.map((o, i) => (
              <Step key={o.t} on={step === i} delay={o.at} className="absolute inset-0 flex flex-col justify-center rounded-[1.6rem] bg-ok/12 px-[1.7rem] ring-[0.2rem] ring-ok/60">
                <p className="text-[1.6rem] font-semibold whitespace-nowrap">{o.s}</p>
                <p className="mt-[0.4rem] text-[3.4rem] leading-[1.1] font-extrabold whitespace-nowrap text-ok">{o.t}</p>
              </Step>
            ))}
          </div>
        </div>
      </div>
    </Body>
  );
}
