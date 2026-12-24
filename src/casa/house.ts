// Reads the page, then builds the house around it. The page is the plan: every measure comes from its boxes.
import { Group } from 'three';
import { Ink } from './ink';
import type { Paint } from './paints';
import { balcony, band, disc, pipe, pot, room, shutter, surround, wall, type Rect } from './parts';
import type { RoofBox } from './roof';
import type { Letter } from './sign';

export type Win = Rect & { id: string; el: HTMLElement; lamp: number; hole: boolean };
export type Floor = { id: string; el: HTMLElement; top: number; bottom: number; balcony: string; wins: Win[] };
export type Plan = { width: number; phone: boolean; quiet: Rect[]; sign: Letter[]; roof?: RoofBox; floors: Floor[]; ground: number; x0: number; x1: number };

/** Where the page starts to stack its windows. The same number is in home.css. */
const narrow = matchMedia('(max-width: 900px)');

const box = (el: Element): Rect => {
  const r = el.getBoundingClientRect();
  return { x: r.left + scrollX, y: -(r.bottom + scrollY), w: r.width, h: r.height };
};

/** Where every letter of the heading sits, so the sign can stand in exactly the same place. */
function letters(el: HTMLElement): Letter[] {
  const size = parseFloat(getComputedStyle(el).fontSize);
  const out: Letter[] = [];
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  while (walk.nextNode()) {
    const node = walk.currentNode as Text;
    for (let i = 0; i < node.length; i++) {
      const char = node.data[i];
      if (!char.trim()) continue;
      range.setStart(node, i);
      range.setEnd(node, i + 1);
      const r = range.getBoundingClientRect();
      // The line box is centred on the letter box: ascent 1.09 em, descent 0.34 em.
      const middle = r.top + scrollY + r.height / 2;
      out.push({ char, x: r.left + scrollX, baseline: -(middle + (1.09 - 0.34) * 0.5 * size), size });
    }
  }
  return out;
}

let lampCount = 0;

export function measure(root: HTMLElement): Plan {
  const width = document.documentElement.clientWidth;
  const tiles = root.querySelector('[data-part="roof"]');
  const roof = tiles && box(tiles);
  const h1 = root.querySelector<HTMLElement>('[data-part="sign"]');
  lampCount = 0;
  const floors = [...root.querySelectorAll<HTMLElement>('[data-floor]')].map((el) => {
    const b = box(el);
    return {
      id: el.dataset.floor!,
      el,
      top: b.y + b.h,
      bottom: b.y,
      balcony: el.dataset.balcony ?? '',
      wins: [...el.querySelectorAll<HTMLElement>('[data-win]')].map((w) => ({
        ...box(w),
        id: w.dataset.win!,
        el: w,
        lamp: Math.min(14, ++lampCount),
        hole: w.dataset.hole !== 'no',
      })),
    };
  });
  return {
    width,
    phone: narrow.matches,
    sign: h1 ? letters(h1) : [],
    quiet: [...root.querySelectorAll('[data-quiet]')].map(box),
    roof: roof ? { x0: -140, x1: width + 140, eave: roof.y, ridge: roof.y + roof.h, page: width } : undefined,
    floors,
    ground: floors.at(-1)!.bottom,
    x0: -40,
    x1: width + 40,
  };
}

/** Everything that never moves. One mesh per floor, so floors off screen cost nothing. */
export function build(plan: Plan): Group {
  const house = new Group();
  const { phone } = plan;
  plan.floors.forEach((f, i) => {
    const ink = new Ink();
    const holes = f.wins.filter((w) => w.hole).map(({ x, y, w, h }) => ({ x, y, w, h }));
    const last = i === plan.floors.length - 1;
    const ground = f.id === 'ground';
    wall(ink, plan.x0, f.bottom, plan.x1, f.top, holes, ground ? 'stone' : 'wall');
    if (ground) courses(ink, plan, f, holes);
    // a marble plaque for the names on the bells
    for (const el of f.el.querySelectorAll('[data-plaque]')) {
      const r = box(el);
      ink.box(r.x, r.y, 0, r.w, r.h, 9, 'plaque', { ink: 1.8 });
      for (const [a, b] of [[14, 14], [r.w - 14, 14], [14, r.h - 14], [r.w - 14, r.h - 14]]) disc(ink, r.x + a, r.y + b, 9, 4.4, 'yellow', 2.4, 12, 1.1);
    }
    for (const w of f.wins) if (w.hole) opening(ink, w, phone);
    // A house cut out of the street, on the project pages, starts and ends with a moulding.
    if (!i && !plan.roof) band(ink, plan.x0, plan.x1, f.top - 24, 20, 13);
    if (last && !ground) band(ink, plan.x0, plan.x1, f.bottom, 26, 13);
    else if (!ground) {
      if (f.balcony === 'full') balcony(ink, plan.x0, plan.x1, f.bottom, { ends: false });
      else band(ink, plan.x0, plan.x1, f.bottom - 9, 20, plan.floors[i + 1].id === 'ground' ? 26 : 11);
    }
    if (f.balcony === 'full' && !phone) {
      const seat = f.wins[0];
      pot(ink, 46, f.bottom, 58, 1.15, 'tall', i + 3);
      pot(ink, plan.width - 60, f.bottom, 56, 1.1, 'geranium', i + 5);
      if (seat) pot(ink, seat.x + seat.w + 60, f.bottom, 58, 0.95, 'bush', i + 9);
    }
    house.add(ink.build());
  });
  if (plan.floors.at(-1)!.id === 'ground') street(house, plan);
  // pipes run down the whole front
  const pipes = new Ink();
  const foot = plan.floors.at(-1)!.bottom + (plan.floors.at(-1)!.id === 'ground' ? 8 : 27);
  const top = plan.roof ? plan.roof.eave - 14 : plan.floors[0].top - 25;
  for (const x of phone ? [plan.width - 1] : [22, plan.width - 24]) pipe(pipes, x, foot, top);
  house.add(pipes.build());
  return house;
}

/** Joints between the big stones of the ground floor. */
function courses(ink: Ink, plan: Plan, f: Floor, holes: Rect[]) {
  const step = 74;
  for (let y = f.bottom + step, r = 0; y < f.top - 20; y += step, r++) {
    const cuts = holes.filter((h) => y > h.y && y < h.y + h.h + 16).sort((a, b) => a.x - b.x);
    let x = plan.x0;
    for (const c of cuts) {
      ink.line([x, y, 0], [c.x - 16, y, 0], 1);
      x = c.x + c.w + 16;
    }
    ink.line([x, y, 0], [plan.x1, y, 0], 1);
  }
}

/** Pavement, kerb and road, running out towards the visitor. */
function street(house: Group, plan: Plan) {
  const y = plan.ground;
  const ink = new Ink();
  const a = plan.x0 - 400;
  const b = plan.x1 + 400;
  const flat = (z0: number, z1: number, h: number, paint: Paint) => ink.poly([[a, h, z0], [a, h, z1], [b, h, z1], [b, h, z0]], paint);
  flat(0, 330, y, 'stone');
  ink.poly([[a, y - 16, 330], [b, y - 16, 330], [b, y, 330], [a, y, 330]], 'stoneDark');
  flat(330, 1400, y - 16, 'road'); // past the visitor's feet, so it never ends on screen
  ink.line([a, y, 0], [b, y, 0], 1.8);
  for (const z of [110, 220, 330]) ink.line([a, y, z], [b, y, z], z === 330 ? 1.8 : 1);
  ink.line([a, y - 16, 330], [b, y - 16, 330], 1.4);
  for (let r = 0; r < 3; r++) for (let x = a + (r % 2) * 80; x < b; x += 160) ink.line([x, y, r * 110], [x, y, (r + 1) * 110], 1);
  house.add(ink.build());
}

function opening(ink: Ink, w: Win, phone: boolean) {
  const door = w.el.dataset.door !== undefined;
  room(ink, w, { lamp: w.lamp });
  surround(ink, w, { t: phone ? 11 : 16, sill: !door, cornice: !door && !phone });
  if (w.el.dataset.shutters !== undefined && !phone) {
    const leaf = Math.min(118, w.w * 0.3);
    shutter(ink, w.x - 16 - leaf - 5, w.y, leaf, w.h);
    shutter(ink, w.x + w.w + 21, w.y, leaf, w.h);
  }
  if (w.el.dataset.balcony !== undefined) {
    const out = phone ? 30 : 64;
    balcony(ink, w.x - 16 - out, w.x + w.w + 16 + out, w.y - (door ? 0 : 26), { deep: 78, rail: phone ? 78 : 92 });
  }
}

export type { Paint };
