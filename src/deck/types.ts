import type { ComponentType } from 'react';

export type SectionId = 'open' | 'photo' | 'flow' | 'close';

export interface SlideProps {
  /** 지금 몇 번째 동작까지 보여 줄지(0부터) */
  step: number;
}

export interface SlideDef {
  id: string;
  section: SectionId;
  title: string;
  /** 클리커로 넘길 동작 수(1이면 한 번에 다 보임) */
  steps: number;
  /** 발표자 창에 보일 대본. src/script.ts 한 곳에서 온다 */
  notes: string;
  /** 미리 받아 둘 이미지 */
  images?: string[];
  Component: ComponentType<SlideProps>;
}
