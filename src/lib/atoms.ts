import { atom } from 'jotai';

// Scroll options configuration
export const scrollOptionsAtom = atom({
  behavior: 'smooth' as ScrollBehavior,
  offset: 24, // pixels to offset from top
  focusDelay: 300 // ms to wait before focusing
});
