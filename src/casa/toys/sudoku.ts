// Sudoku: a window of nine panes, one for each number. One pane is empty and three numbers wait on the sill.
import { Group } from 'three';
import { Ink } from '../ink';
import { capHeight, letter, letterWidth } from '../sign';
import { Spring } from '../springs';
import { later, pick, shuffle, type Setting, type Toy } from './toy';

/** The puzzle on the page is solved and the next one is due, also if the house is built again before it comes. */
let solved = false;

export function sudoku({ win, stage, still, phone, signal }: Setting): Toy {
  const group = new Group();
  const lamp = win.lamp;
  const bar = phone ? 9 : 13;
  const pw = (win.w - bar * 4) / 3;
  const ph = (win.h - bar * 4) / 3;
  const at = (i: number) => ({
    x: win.x + bar + (i % 3) * (pw + bar) + pw / 2,
    y: win.y + win.h - bar - Math.floor(i / 3) * (ph + bar) - ph / 2,
  });

  // the sash
  const sash = new Ink();
  sash.lamp = lamp;
  for (let i = 0; i < 4; i++) {
    sash.box(win.x + i * (pw + bar), win.y, -26, bar, win.h, 14, 'white', { ink: 1.3 });
    sash.box(win.x, win.y + i * (ph + bar), -25, win.w, bar, 14.5, 'white', { ink: 1.3 });
  }
  group.add(sash.build());

  // one drawing per digit, shared by every pane that shows it
  const size = Math.min(pw, ph) * 0.92;
  const digits = Array.from({ length: 10 }, (_, n) => {
    const ink = new Ink();
    ink.lamp = 0;
    if (n) letter(ink, String(n), -letterWidth(String(n), size) / 2, -capHeight(size) / 2, size, 2, 7, 'iron', { ink: 0 });
    return ink.build();
  });

  const panes = Array.from({ length: 9 }, (_, i) => {
    const pane = new Group();
    const ink = new Ink();
    ink.lamp = lamp;
    ink.box(-pw / 2 + 0.5, -ph / 2 + 0.5, -2, pw - 1, ph - 1, 4, 'glass', { ink: 1 });
    pane.add(ink.build());
    // two strokes of light, only where the glass is empty
    const shine = new Ink();
    shine.line([-pw * 0.34, ph * 0.2, 2.4], [-pw * 0.16, ph * 0.38, 2.4], 1.6);
    shine.line([-pw * 0.34, ph * 0.08, 2.4], [-pw * 0.05, ph * 0.37, 2.4], 1.6);
    const glint = shine.build();
    pane.add(glint);
    const front = new Group();
    pane.add(front);
    const p = at(i);
    pane.position.set(p.x, p.y, -20);
    group.add(pane);
    return { pane, front, glint, turn: new Spring(0, 0, 110, 17), shake: new Spring(0, 0, 420, 14), n: 0 };
  });

  // a red frame that shows which pane already has the number
  const mark = new Group();
  const m = new Ink();
  const t = 6;
  m.box(-pw / 2, ph / 2 - t, 0, pw, t, 5, 'red', { ink: 1.1 });
  m.box(-pw / 2, -ph / 2, 0, pw, t, 5, 'red', { ink: 1.1 });
  m.box(-pw / 2, -ph / 2, 0, t, ph, 5, 'red', { ink: 1.1 });
  m.box(pw / 2 - t, -ph / 2, 0, t, ph, 5, 'red', { ink: 1.1 });
  mark.add(m.build());
  mark.visible = false;
  group.add(mark);

  // three blocks on the sill
  const buttons = [...win.el.querySelectorAll<HTMLButtonElement>('[data-block]')];
  const b = phone ? 46 : 62;
  const small = b * 0.66;
  const blocks = buttons.map((button) => {
    const block = new Group();
    const ink = new Ink();
    ink.whole = true;
    ink.box(-b / 2, -b / 2, -b * 0.28, b, b, b * 0.56, 'yellow', { ink: 1.6 });
    block.add(ink.build());
    const face = new Group();
    face.position.z = b * 0.28;
    face.scale.setScalar(small / size);
    block.add(face);
    group.add(block);
    const r = button.getBoundingClientRect();
    const home = { x: r.left + scrollX + r.width / 2, y: -(r.top + scrollY + r.height / 2), z: b * 0.28 };
    block.position.set(home.x, home.y, home.z);
    return {
      button, block, face, home, n: 0,
      x: new Spring(home.x, home.x, 130, 17), y: new Spring(home.y, home.y, 130, 17), z: new Spring(home.z, home.z, 130, 17), s: new Spring(1, 1, 260, 18),
      turn: new Spring(0, 0, 60, 13), shake: new Spring(0, 0, 420, 14), press: new Spring(1, 1, 400, 26), old: false,
    };
  });

  // the shelf they stand on
  const shelf = new Ink();
  const foot = blocks[0].home.y - b / 2;
  const left = blocks[0].home.x - b * 1.05;
  const right = blocks[blocks.length - 1].home.x + b * 1.05;
  const deep = b * 0.56 + 12;
  shelf.box(left, foot - 11, 0, right - left, 11, deep, 'wood', { ink: 1.6 });
  for (const x of [left + 18, right - 26]) {
    shelf.box(x, foot - 34, 0, 8, 23, 8, 'iron', { ink: 0 });
    shelf.line([x + 4, foot - 32, 8], [x + 4, foot - 12, deep - 8], 3);
  }
  group.add(shelf.build());

  const fit = (Math.min(pw, ph) / b) * 0.97; // a number that is right grows to fill its pane

  let gap = 4;
  let missing = 1;
  let busy = false;
  let lit = 0;
  let marks = 0;
  const show = (slot: Group, n: number) => slot.clear() && slot.add(digits[n].clone());
  const face = (p: (typeof panes)[number]) => {
    show(p.front, p.n);
    p.glint.visible = p.n === 0;
  };

  // The page already shows a puzzle, so the drawing starts with that one, and every new one is written back to the page.
  const nine = [...win.el.querySelectorAll('.nine b')];
  const ALL = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  /** `fresh` makes a new puzzle, `calm` puts it there without the turning. */
  function deal(fresh: boolean, calm = still) {
    const order = fresh ? shuffle(ALL) : nine.map((b) => Number(b.textContent));
    const was = gap;
    gap = fresh ? pick([0, 1, 2, 3, 4, 5, 6, 7, 8]) : order.indexOf(0);
    missing = fresh ? order[gap] : ALL.find((n) => !order.includes(n))!;
    nine.forEach((b, i) => (b.textContent = i === gap ? '' : String(order[i])));
    win.el.ariaLabel = win.el.dataset.nine!.replace('{n}', order.filter((n) => n && n !== missing).join(', '));
    panes.forEach((p, i) => {
      p.n = i === gap ? 0 : order[i];
      if (calm) return void face(p);
      // One after the other, and the pane that was empty last, when the block is out of its way.
      later(45 * ((i - was + 9) % 9 || 9), signal, () => {
        p.turn.to = Math.PI;
        stage.wake();
      });
    });
    const choice = fresh ? shuffle([missing, ...shuffle(order.filter((n) => n !== missing)).slice(0, 2)]) : buttons.map((b) => Number(b.textContent));
    blocks.forEach((k, i) => {
      k.n = choice[i];
      k.button.textContent = String(k.n);
      const rest = [[k.x, k.home.x], [k.y, k.home.y], [k.z, k.home.z], [k.s, 1]] as const;
      if (calm) {
        for (const [s, v] of rest) s.set(v);
        show(k.face, k.n);
        return;
      }
      // A hop and one turn, and the new number is there when the front comes round again. The one in the window flies home meanwhile.
      for (const [s, v] of rest) s.to = v;
      k.z.v = 620;
      k.turn.x = 0;
      k.turn.to = Math.PI * 2;
      k.old = true;
    });
    busy = false;
    solved = false;
    lit = 0;
    stage.wake();
  }

  for (const k of blocks) {
    const press = (to: number) => () => {
      k.press.to = busy ? 1 : to;
      stage.wake();
    };
    k.button.addEventListener('pointerdown', press(0.94), { signal });
    for (const end of ['pointerup', 'pointercancel', 'pointerleave']) k.button.addEventListener(end, press(1), { signal });
    k.button.addEventListener('click', () => {
      if (busy) return;
      if (k.n !== missing) {
        const i = panes.findIndex((p) => p.n === k.n);
        const p = at(i);
        mark.position.set(p.x, p.y, -14);
        mark.visible = true;
        panes[i].shake.v = still ? 0 : 26;
        k.shake.v = still ? 0 : 260;
        win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'twice', n: k.n } }));
        const mine = ++marks; // a second mistake gets its own time
        later(900, signal, () => {
          if (mine === marks) mark.visible = false;
          stage.wake();
        });
        stage.wake();
        return;
      }
      busy = true;
      solved = true;
      const p = at(gap);
      if (still) for (const [s, v] of [[k.x, p.x], [k.y, p.y], [k.z, -10]] as const) s.set(v);
      else for (const [s, v] of [[k.x, p.x], [k.y, p.y], [k.z, -10]] as const) s.to = v;
      if (!still) k.z.v = 700;
      if (still) k.s.set(fit);
      else k.s.to = fit;
      lit = 1;
      win.el.dispatchEvent(new CustomEvent('told', { detail: { state: 'right', n: k.n } }));
      later(1200, signal, () => deal(true));
      stage.wake();
    }, { signal });
  }
  deal(solved, true);

  return {
    group,
    glow: () => lit,
    step(dt) {
      let on = false;
      for (const p of panes) {
        if (p.turn.step(dt)) on = true;
        if (p.shake.step(dt)) on = true;
        if (p.turn.to && p.turn.x > Math.PI / 2) {
          // edge on, nobody sees the number change
          face(p);
          p.turn.x -= Math.PI;
          p.turn.to = 0;
        }
        p.pane.rotation.y = p.turn.x;
        p.pane.rotation.z = p.shake.x * 0.09;
      }
      for (const k of blocks) {
        for (const s of [k.x, k.y, k.z, k.s, k.turn, k.shake, k.press]) if (s.step(dt)) on = true;
        if (k.old && k.turn.x > Math.PI) {
          k.old = false;
          show(k.face, k.n);
        }
        k.block.position.set(k.x.x + k.shake.x, k.y.x, k.z.x);
        k.block.rotation.y = k.turn.x;
        const size = k.s.x * k.press.x;
        k.block.scale.set(size, size, Math.min(1, size));
      }
      return on;
    },
  };
}
