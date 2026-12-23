import type { ComponentType } from 'react';
import { asset } from '../config';
import type { SectionId, SlideDef, SlideProps } from '../deck/types';
import { SCRIPT, notes, steps } from '../script';
import { CoverSlide, NextSlide } from './ends';
import { AutoSlide, CsvSlide, PaperSlide } from './flow';
import { NumberSlide, PipeSlide, ResultSlide, WallSlide } from './photo';

const n = (count: number, f: (i: number) => string) => Array.from({ length: count }, (_, i) => asset(f(i + 1)));

const VIEW: Record<string, { section: SectionId; Component: ComponentType<SlideProps>; images?: string[] }> = {
  cover: { section: 'open', Component: CoverSlide, images: [asset('logo/yonam.png'), asset('logo/ktl.png')] },
  number: { section: 'photo', Component: NumberSlide, images: [asset('photo/wall.jpg'), ...n(6, (i) => `photo/m${i}.jpg`)] },
  wall: { section: 'photo', Component: WallSlide },
  pipe: { section: 'photo', Component: PipeSlide, images: ['o1.jpg', 'o2_lcd.jpg', 'o3_lcdbox.jpg', 'v_raw.png', 'v_con.png', 'v_pad.png'].map((f) => asset(`photo/${f}`)) },
  result: { section: 'photo', Component: ResultSlide },
  csv: { section: 'flow', Component: CsvSlide, images: [asset('flow/flowmeter.jpg')] },
  paper: { section: 'flow', Component: PaperSlide, images: [...n(3, (i) => `doc/report${i}.jpg`), ...n(4, (i) => `doc/journal${i}.jpg`)] },
  auto: { section: 'flow', Component: AutoSlide, images: [...['c0_wait', 'd0_start', 'd1_make_1', 'd1_make_2', 'd1_make_3', 'd3_journal'].map((f) => asset(`flow/${f}.jpg`)), ...n(6, (i) => `flow/c${i}_in.jpg`)] },
  next: { section: 'close', Component: NextSlide, images: [asset('flow/use_sampling.jpg'), asset('flow/use_flow.jpg')] },
};

/** 장 순서와 동작 수는 대본(script.ts)이 정한다 */
export const SLIDES: SlideDef[] = SCRIPT.map((p) => ({ id: p.id, title: p.title, steps: steps(p.id), notes: notes(p.id), ...VIEW[p.id] }));
