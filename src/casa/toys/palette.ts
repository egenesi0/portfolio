// Palette: a five-striped awning. Pull it and it comes back in a new palette, which can also paint the whole house.
import { Group } from 'three';
import { oklch } from '../colour';
import { mixUp, START, type Swatch } from '../swatches';
import { Ink, type P3 } from '../ink';
import { repaint, type Paint } from '../paints';
import { Spring } from '../springs';
import type { Setting, Toy } from './toy';

const STRIPES: Paint[] = ['stripe1', 'stripe2', 'stripe3', 'stripe4', 'stripe5'];
/** The colours of the awning now. They outlive the drawing of it. */
let current = START;

export function palette({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const awning = new Group();
  group.add(awning);
  const out = phone ? 78 : 112;
  const drop = phone ? 62 : 84;
  const over = phone ? 8 : 18;
  const x0 = win.x - over;
  const w = win.w + over * 2;
  const top = win.y + win.h + (phone ? 14 : 20);

  const ink = new Ink();
  const parts = 10;
  const sw = w / parts;
  for (let i = 0; i < parts; i++) {
    const paint = STRIPES[i % 5];
    const a = x0 + i * sw;
    const b = a + sw;
    const slope: P3[] = [[a, -drop, out], [b, -drop, out], [b, 0, 6], [a, 0, 6]];
    ink.poly(slope, paint);
    ink.poly([...slope].reverse().map(([x, y, z]) => [x, y - 2, z - 2] as P3), paint);
    ink.line([a, 0, 6], [a, -drop, out], 1.2);
    // hanging edge, cut in a curve
    const n = 7;
    const edge: P3[] = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n;
      edge.push([a + sw * t, -drop - 13 - Math.sin(t * Math.PI) * 13, out]);
    }
    ink.poly([...edge, [b, -drop, out], [a, -drop, out]], paint);
    ink.path(edge, 1.4);
    ink.line([a, -drop, out], [a, -drop - 13, out], 1.1);
  }
  ink.line([x0 + w, 0, 6], [x0 + w, -drop, out], 1.4);
  ink.line([x0 + w, -drop, out], [x0 + w, -drop - 13, out], 1.4);
  ink.line([x0, -drop, out], [x0 + w, -drop, out], 1.4);
  ink.line([x0, 0, 6], [x0 + w, 0, 6], 1.6);
  for (const x of [x0 + 5, x0 + w - 5]) ink.line([x, -drop * 0.98, out - 3], [x, -drop * 1.25, 2], 2.4);
  awning.add(ink.build());
  awning.position.set(0, top, 0);
  const roll = new Ink();
  roll.box(x0 - 4, top - 5, 0, w + 8, 14, 15, 'stoneDark', { ink: 1.5 });
  group.add(roll.build());

  // jars of colour behind the glass, one for each stripe
  const jars = new Ink();
  jars.lamp = win.lamp;
  const shelf = win.y + win.h * 0.36;
  jars.box(win.x - 30, shelf - 9, -150, win.w + 60, 9, 92, 'wood', { ink: 1.4 });
  const jw = win.w / 6.4;
  STRIPES.forEach((p, i) => {
    const cx = win.x + win.w * (0.12 + i * 0.19);
    const h = jw * [1.15, 0.86, 1.3, 0.95, 1.12][i];
    jars.lathe(cx, -100, [[shelf, jw * 0.4], [shelf + h * 0.8, jw * 0.4], [shelf + h * 0.92, jw * 0.26], [shelf + h, jw * 0.26]], p, { sides: 14, ink: 1.4 });
    jars.lathe(cx, -100, [[shelf + h, jw * 0.3], [shelf + h + jw * 0.13, jw * 0.3]], 'white', { sides: 14, ink: 1.3 });
  });
  // a counter with brushes in a pot
  jars.box(win.x - 30, win.y - 6, -170, win.w + 60, win.h * 0.12, 116, 'wood', { ink: 1.4 });
  const cy = win.y - 6 + win.h * 0.12;
  jars.lathe(win.x + win.w * 0.2, -92, [[cy, 15], [cy + 34, 19]], 'stone', { sides: 12, ink: 1.4 });
  (['red', 'yellow', 'blue'] as const).forEach((p, i) => {
    const bx = win.x + win.w * 0.2 + (i - 1) * 9;
    jars.line([bx, cy + 30, -90], [bx + (i - 1) * 9, cy + 74, -88], 3);
    jars.box(bx + (i - 1) * 9 - 4, cy + 72, -90, 8, 16, 5, p, { ink: 1.2 });
  });
  group.add(jars.build());

  const pull = win.el.querySelector<HTMLButtonElement>('[data-pull]')!;
  const open = new Spring(1, 1, 90, 12);
  let next: Swatch[] | null = null;

  function dye(p: Swatch[]) {
    current = p;
    p.forEach((s, i) =>
      repaint(STRIPES[i], {
        0: s.hex, 1: oklch(s.l * 0.8, s.c * 0.9, s.h), 2: oklch(s.l * 0.62, s.c * 0.7, s.h), 3: oklch(s.l * 0.48, s.c * 0.65, s.h), 4: oklch(Math.min(0.93, s.l * 1.05), s.c, s.h),
      }),
    );
    win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'dyed', palette: p } }));
  }
  pull.addEventListener('click', () => {
    next = mixUp();
    if (still) {
      dye(next);
      next = null;
    } else open.to = 0.1;
    stage.wake();
  }, { signal });
  dye(current);

  return {
    group,
    step(dt) {
      const moving = open.step(dt);
      if (next && open.x < 0.16) {
        dye(next);
        next = null;
        open.to = 1;
      }
      awning.scale.set(1, open.x, 0.25 + open.x * 0.75);
      return moving;
    },
  };
}
