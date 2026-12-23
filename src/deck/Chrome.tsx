import { AnimatePresence, motion } from 'motion/react';
import { EASE } from '../ui/motion';
import { useDeck } from './DeckContext';
import { SECTIONS } from './sections';

/** 장이 바뀌어도 자리를 지키는 요소: 지금 이야기 꼬리표(왼쪽 위)와 진행 막대 */
export function Chrome() {
  const { slides, index, globalStep, totalSteps } = useDeck();
  const slide = slides[index];
  return (
    <>
      <AnimatePresence mode="wait">
        {slide.section !== 'open' && (
          <motion.div
            key={slide.section}
            data-chrome="꼬리표"
            className="absolute top-[3.6rem] left-[8rem] z-20 inline-flex items-center gap-[0.8rem] rounded-full bg-accent/10 px-[1.5rem] py-[0.55rem] ring-1 ring-accent/40"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: EASE }}
          >
            <span className="h-[0.9rem] w-[0.9rem] rounded-full bg-accent" />
            <span className="text-[1.6rem] font-bold">{SECTIONS[slide.section].badge}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <div data-progress className="absolute inset-x-0 bottom-0 z-20 h-[0.4rem] bg-white/5">
        <motion.div className="h-full w-full origin-left bg-accent" initial={false} animate={{ scaleX: globalStep / totalSteps }} transition={{ duration: 0.6, ease: EASE }} />
      </div>
    </>
  );
}
