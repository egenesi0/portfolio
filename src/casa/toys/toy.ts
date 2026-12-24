// What every window has in common.
import type { Group } from 'three';
import type { Lang } from '../../data/projects';
import type { Win } from '../house';
import type { Stage } from '../stage';

export type Toy = {
  group: Group;
  /** Moves things. Return true while there is more to move. */
  step?(dt: number, now: number): boolean | void;
  /** Lamp level this window wants by day, 0 to 1. At night every lamp is on anyway. */
  glow?(): number;
  /** For the keyboard: does what a press on its robot does. True if there was one to press. */
  bonk?(): boolean;
  /** The drawing was taken away: ends what would go on without it. */
  quit?(): void;
};

export type Setting = {
  win: Win;
  /** Every window of the same floor, this one included. */
  mates: Win[];
  stage: Stage;
  lang: Lang;
  /** True when the visitor asked for less motion. */
  still: boolean;
  phone: boolean;
  /** Undo list: anything added to the page or the window that must go when the house is rebuilt. What the visitor did in a window stays: the toys keep it outside. */
  signal: AbortSignal;
};

export const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
export const shuffle = <T>(list: readonly T[]) => {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const later = (ms: number, signal: AbortSignal, run: () => void) => {
  const t = setTimeout(run, ms);
  signal.addEventListener('abort', () => clearTimeout(t), { once: true });
};
