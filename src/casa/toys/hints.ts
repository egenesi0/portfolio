// hints: an old monitor on the sill. The text on it is real text in the page, this only draws the set around it.
import { Group } from 'three';
import { Ink } from '../ink';
import { disc } from '../parts';
import type { Setting, Toy } from './toy';

export function hints({ win, phone }: Setting): Toy {
  const group = new Group();
  const r = win.el.querySelector('[data-tty]')!.getBoundingClientRect();
  const x = r.left + scrollX;
  const y = -(r.bottom + scrollY);
  const { width: w, height: h } = r;
  const e = phone ? 14 : 24;
  const chin = phone ? 30 : 46;
  const ink = new Ink();
  ink.lamp = win.lamp;
  // glass, exactly on the wall line so the text never slides off it
  ink.poly([[x - 4, y - 4, -0.5], [x + w + 4, y - 4, -0.5], [x + w + 4, y + h + 4, -0.5], [x - 4, y + h + 4, -0.5]], 'screen', { lamp: 0 });
  // case, in four pieces around the glass
  const z = -14;
  const d = 24;
  ink.box(x - e, y + h, z, w + e * 2, e, d, 'stone', { ink: 0 });
  ink.box(x - e, y - chin, z, w + e * 2, chin, d, 'stone', { ink: 0 });
  ink.box(x - e, y, z, e, h, d, 'stone', { ink: 0 });
  ink.box(x + w, y, z, e, h, d, 'stone', { ink: 0 });
  const f = z + d;
  const outer: [number, number][] = [[x - e, y - chin], [x + w + e, y - chin], [x + w + e, y + h + e], [x - e, y + h + e]];
  ink.path(outer.map(([a, b]) => [a, b, f]), 1.9, true);
  ink.path([[x, y, f], [x + w, y, f], [x + w, y + h, f], [x, y + h, f]], 1.5, true);
  // the tube behind it
  ink.box(x + w * 0.1, y + h * 0.04, -130, w * 0.8, h * 0.9, 116, 'stoneDark', { ink: 1.3 });
  // badge, button, lamp
  ink.box(x, y - chin * 0.62, f, phone ? 34 : 54, phone ? 8 : 11, 2, 'stoneDark', { ink: 1 });
  disc(ink, x + w - 12, y - chin * 0.52, f - 2, phone ? 6 : 9, 'stoneDark', 6, 18);
  disc(ink, x + w - (phone ? 32 : 42), y - chin * 0.52, f - 2, phone ? 2.6 : 3.6, 'robotEye', 4, 12, 1);
  for (let i = 0; i < 9; i++) ink.line([x + w * 0.42 + i * 7, y - chin * 0.72, f + 0.5], [x + w * 0.42 + i * 7, y - chin * 0.34, f + 0.5], 1.2);
  // the table it stands on, and a mug
  const table = y - chin;
  ink.box(win.x - 38, win.y - 8, -170, win.w + 76, table - win.y + 8, 158, 'wood', { ink: 1.5 });
  const mx = win.x + win.w - (phone ? 24 : 46);
  if (mx - 20 > x + w + e) {
    ink.lathe(mx, -40, [[table, 13], [table + 30, 14]], 'red', { sides: 14, ink: 1.4 });
    ink.path([[mx + 13, table + 24, -40], [mx + 24, table + 22, -40], [mx + 23, table + 9, -40], [mx + 13, table + 6, -40]], 3.2);
  }
  group.add(ink.build());
  return { group, glow: () => 1 };
}
