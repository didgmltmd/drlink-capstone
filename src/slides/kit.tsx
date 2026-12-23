// 슬라이드 공용 틀: 본문 여백, 큰 제목(강조 낱말), 캡션.

import type { ReactNode } from 'react';
import { motion } from 'motion/react';
import { EASE, parseAccent } from '../ui/motion';

const NBSP = String.fromCharCode(160);

/** 꼬리표(위)와 진행 막대(아래)를 피해 본문을 놓는 자리. tight 는 화면 그림이 주인공인 장 */
export function Body({ children, className = '', tight = false }: { children: ReactNode; className?: string; tight?: boolean }) {
  return <div className={`absolute inset-0 px-[8rem] ${tight ? 'pt-[8.6rem] pb-[3.4rem]' : 'pt-[9.4rem] pb-[5rem]'} ${className}`}>{children}</div>;
}

/**
 * 낱말마다 올라오는 큰 제목. *별표* 사이 글자는 강조색 그라데이션으로 칠한다(조사가 붙어도 된다).
 * 예: "지게차가 과속해도, *아무도 모릅니다.*" / "단톡방에 *같은 질문*이 올라왔습니다"
 */
export function Title({
  text,
  show = true,
  delay = 0.15,
  className = 'text-[4.8rem]',
  stagger = 0.05,
}: {
  text: string;
  show?: boolean;
  delay?: number;
  className?: string;
  stagger?: number;
}) {
  const words = parseAccent(text);
  return (
    <h2 className={`leading-[1.18] font-extrabold tracking-[-0.03em] ${className}`} aria-label={text.replaceAll('*', '')}>
      {words.map((pieces, i) => (
        <span key={`${pieces.map((p) => p.t).join('')}-${i}`} className="inline-block overflow-hidden pb-[0.12em] align-top" aria-hidden="true">
          <motion.span
            className="inline-block"
            initial={{ y: '115%' }}
            animate={{ y: show ? '0%' : '115%' }}
            transition={{ duration: 0.85, ease: EASE, delay: show ? delay + i * stagger : 0 }}
          >
            {pieces.map((p, j) => (
              <span key={j} className={p.accent ? 'ink-accent' : undefined}>
                {p.t}
              </span>
            ))}
            {i < words.length - 1 ? NBSP : ''}
          </motion.span>
        </span>
      ))}
    </h2>
  );
}

/** 단계에 따라 보이고 숨는 블록 */
export function Step({
  on,
  delay = 0,
  y = 26,
  x = 0,
  className = '',
  children,
}: {
  on: boolean;
  delay?: number;
  y?: number | string;
  x?: number | string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, x }}
      animate={on ? { opacity: 1, y: 0, x: 0 } : { opacity: 0, y, x }}
      transition={{ duration: 0.7, ease: EASE, delay: on ? delay : 0 }}
    >
      {children}
    </motion.div>
  );
}
