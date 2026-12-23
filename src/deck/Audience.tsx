import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { Background } from './Background';
import { Chrome } from './Chrome';
import { LOOP } from '../loop';
import { useDeck, useDeckKeys } from './DeckContext';
import { Overview } from './Overview';
import { SECTIONS } from './sections';
import { SlideHost } from './SlideHost';

/**
 * 16:9 판을 창에 맞추고, 판 너비에 맞춰 1rem 크기를 정한다(1920px일 때 16px).
 * 아이패드에서는 100vh 가 주소 줄 뒤까지 재어져 판 아래가 잘렸다 → 실제로 보이는 높이(vh)를 바깥 상자에도 그대로 쓴다.
 */
function fit() {
  const vv = window.visualViewport;
  const zoomed = vv ? Math.abs(vv.scale - 1) > 0.01 : false; // 손가락으로 확대한 동안에는 판 크기를 바꾸지 않는다
  const vh = vv && !zoomed ? Math.min(vv.height, window.innerHeight) : window.innerHeight;
  const w = Math.min(window.innerWidth, (vh * 16) / 9);
  const h = (w * 9) / 16;
  document.documentElement.style.fontSize = `${w / 120}px`;
  return { w, h, vh };
}

/** 발표자 창을 연다. 지금 위치(#/장/동작)를 그대로 넘긴다 */
export function openPresenter() {
  const params = new URLSearchParams(window.location.search);
  params.set('presenter', '');
  window.open(`${window.location.pathname}?${params.toString()}${window.location.hash}`, 'drlink-presenter', 'width=1440,height=900');
}

/** 지금 장의 시연 영상을 멈추거나 다시 튼다(K) */
function toggleVideo() {
  const slides = document.querySelectorAll('[data-slide]');
  const video = slides[slides.length - 1]?.querySelector<HTMLVideoElement>('video[data-demo]');
  if (!video) return;
  if (video.paused) void video.play().catch(() => undefined);
  else video.pause();
}

/**
 * 청중 화면(프로젝터).
 * 키: → / PageDown 다음, ← 이전, F 전체 화면, P 발표자 창, O 전체 보기, B 화면 가리기, K 시연 영상 멈춤·재생.
 */
export function Audience() {
  const deck = useDeck();
  const [size, setSize] = useState(fit);
  const [overview, setOverview] = useState(false);
  const swipe = useRef<number | null>(null);

  useEffect(() => {
    const onResize = () => setSize(fit());
    window.addEventListener('resize', onResize);
    window.visualViewport?.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('resize', onResize);
      window.visualViewport?.removeEventListener('resize', onResize);
    };
  }, []);

  // 영상을 구울 때 쓰는 빌드(--mode film)에서만 시간표대로 넘어간다. 공개 사이트는 사람이 눌러야만 넘어간다
  const { index, step, goto } = deck;
  useEffect(() => {
    if (import.meta.env.MODE !== 'film') return;
    const i = LOOP.findIndex((l) => l.index === index && l.step === step);
    const next = LOOP[(i + 1) % LOOP.length];
    const t = window.setTimeout(() => goto(next.index, next.step), LOOP[i].ms);
    return () => window.clearTimeout(t);
  }, [index, step, goto]);

  // 이미지는 처음에 미리 받아 둔다(넘길 때 빈 칸이 보이지 않게)
  useEffect(() => {
    for (const s of deck.slides) {
      for (const src of s.images ?? []) {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      }
    }
  }, [deck.slides]);

  useDeckKeys((e) => {
    const key = e.key.toLowerCase();
    if (overview && e.key === 'Escape') {
      setOverview(false);
      return true;
    }
    if (key === 'f') {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void document.documentElement.requestFullscreen().catch(() => undefined);
      return true;
    }
    if (key === 'p') {
      openPresenter();
      return true;
    }
    if (key === 'o') {
      setOverview((v) => !v);
      return true;
    }
    if (key === 'k') {
      toggleVideo();
      return true;
    }
    return overview; // 전체 보기 중에는 넘기지 않는다
  });

  const slide = deck.slides[deck.index];
  return (
    <div
      className="fixed inset-x-0 top-0 flex items-center justify-center bg-night select-none"
      style={{ height: size.vh }}
      onPointerDown={(e) => {
        if (e.pointerType !== 'mouse') swipe.current = e.clientX;
      }}
      onPointerUp={(e) => {
        if (swipe.current === null) return;
        const dx = e.clientX - swipe.current;
        swipe.current = null;
        if (Math.abs(dx) > 60) (dx < 0 ? deck.next : deck.prev)();
      }}
    >
      <div
        className="deck-canvas relative overflow-hidden"
        style={{ width: size.w, height: size.h, ['--accent' as string]: SECTIONS[slide.section].accent }}
      >
        <LayoutGroup>
          <Background section={slide.section} />
          <SlideHost />
          <Chrome />
        </LayoutGroup>
        <AnimatePresence>{overview && <Overview onClose={() => setOverview(false)} />}</AnimatePresence>
      </div>
      <AnimatePresence>
        {deck.black && (
          <motion.div data-black className="fixed inset-0 z-[60] bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        )}
      </AnimatePresence>
    </div>
  );
}
