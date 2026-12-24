// Color: a window of coloured glass where one pane is slightly off. Every round it gets closer to the others.
import { Group } from 'three';
import { oklch } from '../colour';
import { Ink } from '../ink';
import { repaint } from '../paints';
import { Spring } from '../springs';
import { later, type Setting, type Toy } from './toy';

const GRID = [2, 3, 3, 4, 4, 5, 5, 6];
const GAP = [0.17, 0.13, 0.1, 0.085, 0.07, 0.058, 0.046, 0.036];

/** The game outlives the drawing of it: a window that is built again shows the same panes. `laid` is the round they belong to. */
const game = { round: 0, laid: -1, odd: 0, hue: 28, gap: 0 };

export function color({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const field = new Group();
  group.add(field);
  const board = win.el.querySelector<HTMLElement>('[data-panes]')!;
  const word = board.dataset.panes!;
  let locked = false;
  type Pane = { g: Group; turn: Spring; shake: Spring; press: Spring; wait: number };
  let panes: Pane[] = [];
  let leaving = false;
  const EDGE = Math.PI / 2; // a pane turned this far is only a line

  function lay(first = false) {
    const { round } = game;
    const n = GRID[Math.min(round, GRID.length - 1)];
    const bar = Math.max(4, (phone ? 9 : 13) - n);
    if (game.laid !== round) {
      game.laid = round;
      game.hue = (game.hue + 137) % 360;
      game.odd = Math.floor(Math.random() * n * n);
      game.gap = GAP[Math.min(round, GAP.length - 1)] * (Math.random() > 0.5 ? 1 : -1);
    }
    const { hue, odd, gap } = game;
    const tones = (l: number) => ({
      0: oklch(l, 0.15, hue), 1: oklch(l - 0.13, 0.13, hue),
      2: oklch(l - 0.24, 0.11, hue), 3: oklch(l - 0.33, 0.1, hue), 4: oklch(l + 0.04, 0.15, hue),
    });
    repaint('pane', tones(0.68));
    repaint('paneOdd', tones(0.68 + gap));

    field.traverse((o) => (o as { geometry?: { dispose(): void } }).geometry?.dispose());
    field.clear();
    const pw = (win.w - bar * (n + 1)) / n;
    const ph = (win.h - bar * (n + 1)) / n;
    const lead = new Ink();
    lead.lamp = win.lamp;
    for (let i = 0; i <= n; i++) {
      lead.box(win.x + i * (pw + bar), win.y, -26, bar, win.h, 13, 'white', { ink: 1.2 });
      lead.box(win.x, win.y + i * (ph + bar), -25, win.w, bar, 13.5, 'white', { ink: 1.2 });
    }
    field.add(lead.build());
    panes = Array.from({ length: n * n }, (_, i) => {
      const g = new Group();
      const ink = new Ink();
      ink.lamp = win.lamp;
      ink.whole = true;
      ink.box(-pw / 2, -ph / 2, -2, pw, ph, 4, i === odd ? 'paneOdd' : 'pane', { ink: 1 });
      g.add(ink.build());
      g.position.set(win.x + bar + (i % n) * (pw + bar) + pw / 2, win.y + win.h - bar - Math.floor(i / n) * (ph + bar) - ph / 2, -20);
      field.add(g);
      const calm = first || still;
      g.rotation.y = calm ? 0 : -EDGE;
      return { g, turn: new Spring(calm ? 0 : -EDGE, 0, 90, 14), shake: new Spring(0, 0, 420, 13), press: new Spring(1, 1, 400, 26), wait: calm ? 0 : (i % n) * 0.04 };
    });

    const focused = board.contains(document.activeElement);
    board.style.setProperty('--n', String(n));
    board.replaceChildren(
      ...panes.map((_, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', `${word} ${i + 1}`);
        b.addEventListener('click', () => guess(i), { signal });
        const press = (to: number) => () => {
          panes[i].press.to = locked ? 1 : to;
          stage.wake();
        };
        b.addEventListener('pointerdown', press(0.97), { signal });
        for (const end of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(end, press(1), { signal });
        return b;
      }),
    );
    if (focused) (board.firstElementChild as HTMLElement).focus({ preventScroll: true });
    locked = false;
    stage.wake();
  }

  function guess(i: number) {
    if (locked) return;
    if (i !== game.odd) {
      panes[i].shake.v = still ? 0 : 22;
      win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'no', round: game.round + 1 } }));
      stage.wake();
      return;
    }
    locked = true;
    game.round++;
    if (!still) {
      panes[i].turn.to = Math.PI * 2;
      panes[i].turn.stiff = 60;
    }
    win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'yes', round: game.round + 1 } }));
    stage.wake();
    // The pane you found goes round once, then all of them turn away together and the next round turns in.
    later(still ? 300 : 560, signal, () => {
      if (still) return lay();
      for (const p of panes) {
        p.turn.to = (p.turn.to ? Math.PI * 2 : 0) + EDGE;
        p.turn.stiff = 120;
      }
      leaving = true;
      stage.wake();
    });
  }
  lay(true);

  return {
    group,
    step(dt) {
      let on = false;
      for (const p of panes) {
        if (p.wait > 0) p.wait -= dt;
        else if (p.turn.step(dt)) on = true;
        if (p.wait > 0) on = true;
        for (const s of [p.shake, p.press]) if (s.step(dt)) on = true;
        p.g.rotation.y = p.turn.x;
        p.g.rotation.z = p.shake.x * 0.1;
        p.g.scale.setScalar(p.press.x);
      }
      if (leaving && panes.every((p) => p.turn.x > p.turn.to - 0.03)) {
        leaving = false;
        lay();
      }
      return on;
    },
  };
}
