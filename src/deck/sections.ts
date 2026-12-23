import type { SectionId } from './types';

export const SECTIONS: Record<SectionId, { label: string; badge: string; accent: string }> = {
  open: { label: '여는 말', badge: 'Dr-Link', accent: '#6fb4ec' },
  photo: { label: '기기 화면', badge: '1 · 기기 화면', accent: '#ff9a3d' },
  flow: { label: '유속계', badge: '2 · 유속계', accent: '#4cc3ff' },
  close: { label: '넓히기', badge: 'Dr-Link', accent: '#3dd68c' },
};
