// 발표 영상을 굽는 시간표(tools/film.mjs). 공개 사이트에서는 쓰지 않는다. 숫자는 그 동작에 머무는 시간(ms)
import { SCRIPT } from './script.ts';

const HOLD: Record<string, number[]> = {
  cover: [4200],
  number: [3000, 2600, 7800, 6200],
  wall: [3400, 3800, 3800],
  pipe: [2600, 2400, 3000, 3600, 4000],
  result: [5600, 5200],
  csv: [3000, 5600],
  paper: [2800, 3000, 3600],
  auto: [8600, 12400],
  next: [6200, 6400, 7000],
};

export const LOOP = SCRIPT.flatMap((p, index) =>
  p.say.map((_, step) => {
    const ms = HOLD[p.id]?.[step];
    if (!ms) throw new Error(`시간표에 없는 동작: ${p.id} ${step + 1}`);
    return { index, step, ms };
  }),
);
export const LOOP_MS = LOOP.reduce((n, l) => n + l.ms, 0);
