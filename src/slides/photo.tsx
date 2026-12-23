// 이야기 1 · 기기 화면: 이 숫자를 손으로 친다 → AI에 보낼 수 없다 → 노트북 안에서 읽는다 → 얼마나 줄었나

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { asset } from '../config';
import type { SlideProps } from '../deck/types';
import { CountUp, EASE, Strike, SwapImage } from '../ui/motion';
import { Body, Step, Title } from './kit';

/** 유량을 읽는 사진 여섯 장과 그 값(실제 사진 · 실제 값) */
export const SHOTS = ['1.0306', '1.0285', '1.0302', '1.0317', '1.0328', '1.0334'].map((v, i) => ({ v, src: `photo/m${i + 1}.jpg` }));

/** 한 글자씩 쳐 넣는 엑셀 칸. 앞 칸이 끝나야 다음 칸으로 간다 */
function useTyping(play: boolean, total: number): number {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!play) {
      setN(0);
      return;
    }
    let i = 0;
    let id = 0;
    const start = window.setTimeout(() => {
      id = window.setInterval(() => {
        i += 1;
        setN(i);
        if (i >= total) window.clearInterval(id);
      }, 150);
    }, 900);
    return () => {
      window.clearTimeout(start);
      window.clearInterval(id);
    };
  }, [play, total]);
  return n;
}

/**
 * 물음: 사진 벽(40 × 25 = 1,000장)을 √10배로 키우면 화면에 꼭 100장이 보인다. 거기서 물러나면 1,000장이 된다.
 * 한 번 누르면 100장 → 1,000장이 저절로 이어진다.
 */
function Flood() {
  const [many, setMany] = useState(false);
  useEffect(() => {
    const canvas = document.querySelector('.deck-canvas');
    canvas?.setAttribute('data-immersive', ''); // 사진 벽이 화면을 채우는 동안 꼬리표를 숨긴다
    const t = window.setTimeout(() => setMany(true), 1900);
    return () => {
      canvas?.removeAttribute('data-immersive');
      window.clearTimeout(t);
    };
  }, []);
  return (
    <motion.div data-overlay data-bleed className="absolute inset-0 z-20 overflow-hidden bg-night" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
      <motion.img
        src={asset('photo/wall.jpg')}
        alt="기기 사진 1,000장"
        draggable={false}
        className="absolute inset-0 h-full w-full"
        initial={{ scale: 3.9 }}
        animate={{ scale: many ? 1 : 3.162 }}
        transition={{ duration: many ? 1.7 : 1.2, ease: many ? [0.6, 0, 0.2, 1] : EASE }}
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_75%_at_center,rgb(4_16_28/0.93)_0%,rgb(4_16_28/0.8)_55%,rgb(4_16_28/0.35)_100%)]" />
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <p className="text-[4.4rem] font-bold">이런 사진이</p>
        <div className="relative h-[19rem] w-full">
          <motion.p className="absolute inset-0 text-[15rem] leading-[19rem] font-extrabold tracking-[-0.05em]" initial={{ opacity: 0, scale: 0.7 }} animate={many ? { opacity: 0, scale: 0.6 } : { opacity: 1, scale: 1 }} transition={{ duration: 0.45, ease: EASE, delay: many ? 0 : 0.35 }}>
            100장
          </motion.p>
          <motion.p className="absolute inset-0 text-[17rem] leading-[19rem] font-extrabold tracking-[-0.05em] text-accent" initial={{ opacity: 0, scale: 1.7 }} animate={many ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.7 }} transition={{ duration: 0.7, ease: EASE, delay: many ? 0.25 : 0 }}>
            1,000장
          </motion.p>
        </div>
        <motion.p className="mt-[1rem] text-[5.6rem] font-extrabold" initial={{ opacity: 0, y: 24 }} animate={many ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }} transition={{ duration: 0.6, ease: EASE, delay: many ? 1.2 : 0 }}>
          된다면, 어떻게 할까요?
        </motion.p>
      </div>
    </motion.div>
  );
}

export function NumberSlide({ step }: SlideProps) {
  return (
    <>
      <Typing step={Math.min(step, 2)} />
      <AnimatePresence>{step >= 3 && <Flood key="flood" />}</AnimatePresence>
    </>
  );
}

function Typing({ step }: SlideProps) {
  const typing = step >= 2;
  const typed = useTyping(typing, SHOTS.length * 6);
  const at = Math.min(Math.floor(typed / 6), SHOTS.length - 1);
  return (
    <Body className="flex flex-col">
      <div className="relative h-[7rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={typing ? 'b' : 'a'} className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            {typing ? <Title text="사진을 보고 *하나씩 타이핑*했습니다" className="text-[5.4rem]" /> : <Title text="이 숫자, *보이시나요?*" className="text-[5.4rem]" />}
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="mt-auto grid grid-cols-[50rem_1fr] items-center gap-[5rem]">
        <motion.div
          className="relative z-10 overflow-hidden rounded-[2.4rem] ring-1 ring-white/15"
          initial={{ opacity: 0, x: '27rem', y: 26 }}
          animate={{ opacity: 1, x: step === 0 ? '27rem' : '0rem', y: 0 }}
          transition={{ duration: 0.8, ease: EASE }}
        >
          <div className="relative" style={{ aspectRatio: '617 / 540' }}>
            <SwapImage src={asset(SHOTS[typing ? at : 0].src)} alt="유량계 화면을 찍은 실제 사진" duration={0.25} />
            <motion.span
              data-overlay
              className="absolute rounded-[0.8rem] ring-[0.4rem] ring-accent"
              style={{ left: '20%', top: '74.5%', width: '34.5%', height: '12.5%' }}
              initial={{ opacity: 0, scale: 1.4 }}
              animate={step === 1 ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.4 }}
              transition={{ duration: 0.5, ease: EASE }}
            />
          </div>
        </motion.div>
        <div className="relative h-[40rem]">
          <Step on={step === 1} y={0} className="absolute inset-0 flex flex-col justify-center">
            <p className="text-[2.4rem] font-bold text-sub">기기에 적힌 값</p>
            <motion.p
              className="text-[15rem] leading-[1.1] font-extrabold tracking-[-0.05em] text-accent tabular-nums"
              initial={{ scale: 0.7 }}
              animate={{ scale: step === 1 ? 1 : 0.7 }}
              style={{ transformOrigin: 'left center' }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
            >
              1.0306
            </motion.p>
          </Step>
          <Step on={typing} delay={0.2} className="absolute inset-0 flex flex-col justify-center">
            <div className="overflow-hidden rounded-[1.6rem] bg-white text-night">
              <div className="flex h-[4rem] items-center bg-[#1d6f42] px-[1.8rem] text-[1.7rem] font-bold text-white">엑셀</div>
              {SHOTS.map((s, i) => {
                const n = Math.max(0, Math.min(6, typed - i * 6));
                const on = typing && i === at;
                return (
                  <div key={s.v} className="grid h-[4.6rem] grid-cols-[16rem_1fr] items-center border-t border-black/10">
                    <span className="px-[1.8rem] text-[1.9rem] font-bold text-black/55">사진 {i + 1}</span>
                    <span className={`flex h-full items-center border-l border-black/10 px-[1.8rem] text-[2.7rem] font-extrabold tabular-nums ${on ? 'ring-[0.25rem] ring-[#1d6f42] ring-inset' : ''}`}>
                      {s.v.slice(0, n)}
                      {on && n < 6 && <motion.span className="ml-[0.2rem] h-[2.6rem] w-[0.25rem] bg-night" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />}
                    </span>
                  </div>
                );
              })}
            </div>
            <p className="mt-[1.8rem] text-[2.2rem] leading-[1.4] font-bold">“그 사진들을 보고 저희가 하나씩 다 타이핑 쳤던 거”</p>
            <p className="mt-[0.3rem] text-[1.6rem] font-semibold text-sub">KTL 연구원님 · 12월 4일 미팅</p>
          </Step>
        </div>
      </div>
    </Body>
  );
}

const BOTS = ['ChatGPT', 'Claude', 'Gemini'];

function Laptop({ on }: { on: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <div className="relative flex h-[23rem] w-[38rem] flex-col items-center justify-center gap-[1.2rem] rounded-t-[1.8rem] bg-surface ring-[0.3rem] ring-white/25">
        <div className="flex gap-[1rem]">
          {['시험 사진', '시험 서류'].map((t) => (
            <span key={t} className="rounded-[1rem] bg-white px-[1.8rem] py-[1rem] text-[2.1rem] font-extrabold text-night">
              {t}
            </span>
          ))}
        </div>
        <motion.div
          className="flex h-[7.4rem] w-[25rem] items-center justify-center rounded-[1.4rem] bg-ok text-[3.2rem] font-extrabold text-night"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={on ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.6 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20, delay: on ? 0.25 : 0 }}
        >
          AI
        </motion.div>
      </div>
      <div className="h-[1.6rem] w-[46rem] rounded-b-[1.4rem] bg-white/25" />
      <p className="mt-[1.4rem] text-[2.1rem] font-bold text-sub">연구원님 노트북</p>
    </div>
  );
}

const WALL_TITLE = ['AI에 넣으면 *되지 않을까요?*', '자료를 *밖으로 보낼 수 없습니다*', '그래서 AI를 *노트북 안에* 넣었습니다'];

export function WallSlide({ step }: SlideProps) {
  return (
    <Body className="flex flex-col">
      <div className="relative h-[7rem]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} className="absolute inset-0" exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <Title text={WALL_TITLE[step]} className="text-[5.4rem]" />
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="my-auto grid grid-cols-[46rem_1fr_26rem] items-center">
        <Step on delay={0.25}>
          <Laptop on={step >= 2} />
        </Step>
        <div className="relative flex h-[34rem] items-center justify-center">
          <motion.div
            className="absolute h-[0.5rem] w-[24rem] origin-left rounded-full bg-accent"
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{ scaleX: step === 0 ? 1 : 0.4, opacity: step === 0 ? 1 : 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: step === 0 ? 0.8 : 0 }}
          />
          <motion.div
            className="flex h-full w-[24rem] flex-col items-center justify-center gap-[2.6rem] rounded-[2rem] bg-[#3a1626] text-center ring-[0.3rem] ring-x"
            initial={{ y: -60, opacity: 0 }}
            animate={step >= 1 ? { y: 0, opacity: step === 2 ? 0.35 : 1 } : { y: -60, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 220, damping: 22 }}
          >
            <p className="text-[2.6rem] leading-[1.35] font-extrabold">
              시험 서류
              <br />
              <span className="text-x">외부 반출 불가</span>
            </p>
            <p className="text-[2.6rem] leading-[1.35] font-extrabold">
              외부망
              <br />
              <span className="text-x">연결 불가</span>
            </p>
          </motion.div>
        </div>
        <div className="flex flex-col gap-[1.8rem]">
          {BOTS.map((b, i) => (
            <Step key={b} on delay={0.45 + i * 0.12} x={24} y={0}>
              <div className={`flex h-[8.6rem] items-center justify-center rounded-[1.8rem] bg-raised text-[3rem] font-extrabold ring-1 ring-white/10 transition-opacity duration-500 ${step >= 1 ? 'opacity-35' : ''}`}>{b}</div>
            </Step>
          ))}
        </div>
      </div>
    </Body>
  );
}

const PIPE = [
  { t: '화면 찾기', s: '사진 속 기기 화면의 자리' },
  { t: '정면으로 펴기', s: '비스듬한 화면을 반듯하게' },
  { t: '숫자 칸 찾기', s: '항목 이름과 단위까지 확인' },
  { t: '세 번 읽기', s: '그대로 · 대비 · 여백' },
  { t: '맞춰 보기', s: '하나라도 다르면 빈칸' },
];
const READS = [
  { src: 'photo/v_raw.png', t: '그대로' },
  { src: 'photo/v_con.png', t: '대비 높여서' },
  { src: 'photo/v_pad.png', t: '여백 넓혀서' },
];

export function PipeSlide({ step }: SlideProps) {
  const hero = ['photo/o1.jpg', 'photo/o2_lcd.jpg', 'photo/o3_lcdbox.jpg'][Math.min(step, 2)];
  return (
    <Body className="flex flex-col">
      <Title text="사진 한 장이 *숫자가 되기까지*" className="text-[5rem]" />
      <div className="mt-auto grid grid-cols-[62rem_1fr] items-stretch gap-[4rem]">
        <Step on delay={0.25} className="relative h-[42rem] overflow-hidden rounded-[2.4rem] bg-black/45 ring-1 ring-white/10">
          <motion.div className="absolute inset-[2rem]" animate={{ opacity: step <= 2 ? 1 : 0 }} transition={{ duration: 0.35 }}>
            <SwapImage src={asset(hero)} alt="기기 사진에서 숫자 칸을 찾아 가는 과정" className="object-contain" duration={0.5} />
          </motion.div>
          <motion.div className="absolute inset-0 flex flex-col justify-center gap-[1.6rem] px-[4rem]" initial={{ opacity: 0 }} animate={{ opacity: step >= 3 ? 1 : 0 }} transition={{ duration: 0.4, delay: step === 3 ? 0.2 : 0 }}>
            {READS.map((r, i) => (
              <motion.div
                key={r.src}
                className="grid grid-cols-[14rem_1fr_16rem] items-center gap-[2rem]"
                initial={{ opacity: 0, x: -24 }}
                animate={step >= 3 ? { opacity: 1, x: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: 0.5, ease: EASE, delay: step >= 3 ? 0.3 + i * 0.45 : 0 }}
              >
                <span className="text-[2.1rem] font-bold text-sub">{r.t}</span>
                <span className="flex h-[7.4rem] items-center justify-center overflow-hidden rounded-[1rem] bg-white/10">
                  <img src={asset(r.src)} alt="" className="h-full w-auto" draggable={false} />
                </span>
                <span className="text-right text-[4rem] font-extrabold tabular-nums">1.0306</span>
              </motion.div>
            ))}
            <motion.div
              className="mt-[1rem] flex h-[8.4rem] items-center justify-between rounded-[1.6rem] bg-ok px-[2.6rem] text-night"
              initial={{ opacity: 0, y: 20 }}
              animate={step >= 4 ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="text-[2.6rem] font-extrabold">세 번 모두 같음</span>
              <span className="text-[4.8rem] font-extrabold tabular-nums">1.0306</span>
            </motion.div>
          </motion.div>
        </Step>
        <div className="flex flex-col justify-between">
          {PIPE.map((p, i) => (
            <Step key={p.t} on delay={0.3 + i * 0.08} x={20} y={0} className="relative flex h-[7.6rem] items-center rounded-[1.6rem] px-[2rem]">
              {i === step && <motion.span layoutId="pipe-now" className="absolute inset-0 rounded-[1.6rem] bg-accent/15 ring-[0.2rem] ring-accent" transition={{ type: 'spring', stiffness: 320, damping: 32 }} />}
              <span className={`relative w-[4rem] text-[3rem] font-extrabold tabular-nums ${i <= step ? 'text-accent' : 'text-faint'}`}>{i + 1}</span>
              <span className={`relative transition-opacity duration-300 ${i <= step ? '' : 'opacity-45'}`}>
                <span className="block text-[2.5rem] leading-[1.2] font-extrabold">{p.t}</span>
                <span className="block text-[1.7rem] font-semibold text-sub">{p.s}</span>
              </span>
            </Step>
          ))}
        </div>
      </div>
    </Body>
  );
}

const GAINS = [
  { t: 'AI 모델 크기', was: '1.55GB', now: '32MB' },
  { t: '사진 한 장 읽는 시간', was: '2.93초', now: '0.82초' },
];

export function ResultSlide({ step }: SlideProps) {
  return (
    <Body className="flex flex-col">
      <Title text="열 칸 가운데 *일곱 칸*은 이제 안 쳐도 됩니다" className="text-[5rem]" />
      <div className="mt-auto grid grid-cols-10 gap-[1.2rem]">
        {Array.from({ length: 10 }, (_, i) => {
          const auto = i < 7;
          return (
            <motion.div
              key={i}
              className={`flex h-[11rem] items-center justify-center rounded-[1.6rem] text-[2.2rem] font-extrabold ${auto ? 'bg-accent text-night' : 'bg-white/8 text-sub ring-1 ring-white/15'}`}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.5 + i * 0.09 }}
            >
              {auto ? '자동' : '사람'}
            </motion.div>
          );
        })}
      </div>
      <div className="mt-[2.4rem] grid grid-cols-3 gap-[2rem]">
        <Step on delay={1.5} className="flex h-[17rem] flex-col justify-between rounded-[2rem] bg-accent/15 p-[2.4rem] ring-[0.2rem] ring-accent/60">
          <p className="text-[2.1rem] font-bold">자동으로 넣은 값 중 틀린 값</p>
          <p className="text-[8rem] leading-none font-extrabold text-accent">
            0<span className="ml-[0.8rem] text-[3rem] text-ink">칸</span>
          </p>
        </Step>
        {GAINS.map((g, i) => (
          <Step key={g.t} on={step >= 1} delay={0.1 + i * 0.2} className="flex h-[17rem] flex-col justify-between rounded-[2rem] bg-surface p-[2.4rem] ring-1 ring-white/10">
            <p className="text-[2.1rem] font-bold">{g.t}</p>
            <p className="flex items-baseline justify-between whitespace-nowrap">
              <span className="text-[3rem] font-bold text-sub">
                <Strike show={step >= 1} delay={0.6 + i * 0.2}>
                  {g.was}
                </Strike>
              </span>
              <span className="text-[6.2rem] leading-none font-extrabold tracking-[-0.03em]">{g.now}</span>
            </p>
          </Step>
        ))}
      </div>
      <p className="mt-[2rem] text-[1.5rem] font-semibold text-sub">
        기기 4종의 실제 사진 648장, 숫자 <CountUp to={600} delay={0.4} />칸 가운데 429칸 자동 입력 · 171칸은 사람이 확인 · 정답은 사람이 눈으로 읽은 값
      </p>
    </Body>
  );
}
