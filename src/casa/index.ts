// Opens the house: measures the page, builds, lights it, and keeps it alive only while someone looks.
import { Color, LinearSRGBColorSpace } from 'three';
import { build, measure, type Plan } from './house';
import { Ink } from './ink';
import { shared } from './materials';
import { fade, type Paint, type Tones } from './paints';
import { Roof, type RoofBox } from './roof';
import { sign } from './sign';
import { clamp, inOut, mix, out, Spring } from './springs';
import { toys, type Toy } from './toys';
import type { Lang } from '../data/projects';
import { skyline } from './city';
import { EYE, Stage } from './stage';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const fine = matchMedia('(hover: hover) and (pointer: fine)');
const root = document.documentElement;

/** A new coat of paint for the whole house. `null` is the colour it always had. */
export type Coat = { paints: Partial<Record<Paint, Tones | null>>; sky: { day: string; night: string } | null };

/** `front` is the part of the page that is the house: all of the home page, one floor on a project page. */
export async function open(canvas: HTMLCanvasElement, front: HTMLElement) {
  const stage = new Stage(canvas);
  const compiled = stage.compile();
  await breathe();
  let plan: Plan;
  let roof: Roof | undefined;
  let city: ReturnType<typeof skyline> | undefined;
  let sun = root.dataset.theme === 'dark' ? 1 : 0; // where the day is now, 0 noon to 1 midnight
  let clearHouse = () => {};
  let settle = (_depth: number) => {}; // keeps the name on its heading while the house gets its depth
  let live: { toy: Toy; top: number; bottom: number; lamp: number }[] = [];
  let [w, h, high] = [0, 0, 0]; // the page and the window the house was built for
  const lang = (root.lang === 'it' ? 'it' : 'en') as Lang;

  /** The name on the roof and the city behind it. */
  const above = (roof: Roof, tiles: RoofBox) => {
    const [, foot, back] = roof.at(0, tiles.ridge - tiles.eave);
    city = skyline(plan.width, foot, plan.quiet, plan.sign);
    city.hour(sun);
    if (!plan.sign.length) return [city.group];
    // The sign stands back on the ridge, so it is drawn a little larger to land exactly on the heading.
    const z = back + 6;
    const k = (EYE - z) / EYE;
    const ex = plan.width / 2;
    const ey = -innerHeight / 2;
    const letters = new Ink();
    sign(letters, plan.sign.map((l) => ({ char: l.char, x: ex + (l.x - ex) * k, baseline: ey + (l.baseline - ey) * k, size: l.size * k })), foot + 8, z, 15);
    const name = letters.build();
    settle = (depth) => {
      const s = (EYE - z * depth) / (EYE - z);
      name.scale.set(s, s, 1);
      name.position.set(ex * (1 - s), ey * (1 - s), 0);
    };
    settle(shared.uDepth.value);
    return [name, city.group];
  };

  /** Walls, roof, sign and city. Returns the second half: what lives in the windows. */
  const raise = () => {
    clearHouse();
    [w, h, high] = [root.clientWidth, front.offsetHeight, tall()];
    stage.resize(high, front.getBoundingClientRect().bottom + scrollY);
    plan = measure(front);
    const house = build(plan);
    const parts = [house];
    const gone = new AbortController();
    if (plan.roof) {
      const before = roof;
      roof = new Roof(plan.roof, still.matches, gone.signal);
      if (before) [roof.bonked, roof.patched] = [before.bonked, before.patched]; // the score goes on
      roof.onChange = stage.wake;
      parts.push(roof.group, ...above(roof, plan.roof));
    }
    // Near things first, so the far ones behind them cost nothing.
    parts.forEach((g, i) => g.traverse((o) => (o.renderOrder += i * 0.1)));
    stage.scene.add(...parts);
    const furnish = () => {
      live = plan.floors.flatMap((f) => f.wins.map((win) => ({ win, mates: f.wins }))).flatMap(({ win, mates }) => {
        const make = toys[win.id];
        if (!make) return [];
        const toy = make({ win, mates, stage, lang, still: still.matches, phone: plan.phone, signal: gone.signal });
        toy.step?.(0, 0);
        stage.scene.add(toy.group);
        return [{ toy, top: -(win.y + win.h) - 160, bottom: -win.y + 120, lamp: win.lamp }];
      });
      stage.wake();
    };
    clearHouse = () => {
      clearHouse = () => {};
      gone.abort();
      for (const { toy } of live.splice(0)) {
        stage.scene.remove(toy.group);
        toy.group.traverse((o) => (o as { geometry?: { dispose(): void } }).geometry?.dispose());
      }
      for (const g of parts) {
        stage.scene.remove(g);
        g.traverse((o) => (o as { geometry?: { dispose(): void } }).geometry?.dispose());
      }
    };
    return furnish;
  };
  let furnish = raise();
  await breathe();

  // --- the colours of the page --------------------------------------------------------------------
  // They are transitions on <html>. While the house is in view they stand still and the house moves them,
  // so the wall behind a text and the wall in the drawing are the same colour in every frame.
  // Asking an animation anything makes the browser style the whole page again, so the questions come once, at the start.
  let held: { a: Animation; since: number; delay: number; span: number }[] = [];
  let tinted = -1;
  const hold = (since = 0) => {
    tinted = -1;
    const known = new Map(held.map((h) => [h.a, h]));
    held = root.getAnimations().map((a) => {
      const { delay = 0, duration = 0 } = a.effect!.getTiming();
      return known.get(a) ?? { a, since, delay, span: Number(duration) };
    });
    for (const h of held) h.a.pause();
  };
  /** Moves them. `since` is how far the change already was when a colour joined it. */
  const tint = (k: number) => {
    if (k === tinted) return;
    tinted = k;
    if (k < 1) for (const h of held) h.a.currentTime = h.delay + (h.span * (k - h.since)) / (1 - h.since);
    else for (const h of held.splice(0)) h.a.finish();
  };
  const watched = () => stage.standing && !stage.away && !document.hidden && root.dataset.quick === undefined;

  // --- the hour ---------------------------------------------------------------------------------
  const lamps = shared.uLamp.value as Float32Array;
  let night = root.dataset.theme === 'dark' ? 1 : 0;
  let clock = night; // on its way from 0, day, to 1, night. A second click sends it back, and the sun with it.
  let dim = night; // how dark it was when the last change began
  let way = 1; // which side the shadows reach to
  const evening = new Float32Array(lamps.length);
  const bulbs = Array.from(lamps, () => new Spring(0, 0, 220, 26));
  const applyHour = (n: number, dark = clamp((n - 0.25) / 0.5)) => {
    sun = n;
    city?.hour(still.matches ? Math.round(dark) : n);
    shared.uNight.value = dark;
    // The sun goes down to the right and the moon comes up on the left.
    const low = Math.sin(n * Math.PI);
    stage.rake.x = mix(1, 0.7, n) + low * 2.6 * way;
    stage.rake.y = mix(1, 1.15, n) - low * 0.75;
    for (let i = 1; i < lamps.length; i++) evening[i] = clamp((n - 0.42 - (i % 7) * 0.055) / 0.06);
  };
  applyHour(night);
  evening.forEach((v, i) => bulbs[i].set(v));
  stage.add((dt) => {
    // a lamp is on because it is night, or because somebody turned it on
    let on = false;
    for (let i = 1; i < lamps.length; i++) {
      const own = live.find((l) => l.lamp === i)?.toy.glow?.() ?? 0;
      bulbs[i].to = Math.max(evening[i], own);
      if (bulbs[i].step(dt)) on = true;
      lamps[i] = clamp(bulbs[i].x);
    }
    return on;
  });
  stage.add((dt, now) => {
    let on = false;
    for (const l of live) if (l.bottom > stage.view.top && l.top < stage.view.bottom && l.toy.step?.(dt, now)) on = true;
    return on;
  });
  /** How much of the way from the old light to the new one is done. */
  const share = () => (dim === night ? 1 : (shared.uNight.value - dim) / (night - dim));
  stage.add((dt) => {
    if (clock === night) return false;
    clock = clamp(clock + (night ? dt : -dt) / (still.matches ? 0.2 : 1.5));
    // With less motion the shadows are at once where they belong, and only the light changes.
    if (still.matches) applyHour(night, clock);
    else applyHour(inOut(clock));
    tint(share());
    return clock !== night;
  }, true);
  new MutationObserver(() => {
    const to = root.dataset.theme === 'dark' ? 1 : 0;
    if (to === night) return;
    dryNow();
    if (clock === night) way = to ? 1 : -1; // a sun that turns round goes back the way it came
    dim = shared.uNight.value;
    night = to;
    held = [];
    if (watched()) hold();
    else applyHour((clock = night));
    stage.wake();
  }).observe(root, { attributeFilter: ['data-theme'] });

  // --- a new coat of paint ------------------------------------------------------------------------
  let dry = 1;
  let brush = (_t: number) => {};
  const dryNow = () => {
    if (dry >= 1) return;
    dry = 1;
    brush(1);
  };
  stage.add((dt) => {
    if (dry >= 1) return false;
    dry = Math.min(1, dry + dt / 0.24);
    brush(dry);
    return dry < 1;
  }, true);
  addEventListener('casa:coat', (e) => {
    dryNow();
    const { paints, sky } = (e as CustomEvent<Coat>).detail;
    const { day, night: dark } = stage.sky;
    const was = [day.clone(), dark.clone()];
    const goal = [sky?.day ?? '#8fd19e', sky?.night ?? '#1b2a4e'].map((c) => new Color().setStyle(c, LinearSRGBColorSpace));
    const spread = fade(paints);
    const setting = clock !== night;
    const slow = !setting && watched();
    if (slow) hold();
    else if (setting) hold(share()); // the page is following the sun already
    brush = (t) => {
      spread(t);
      day.lerpColors(was[0], goal[0], t);
      dark.lerpColors(was[1], goal[1], t);
      if (slow) tint(t);
    };
    dry = slow ? 0 : 1;
    brush(dry);
    stage.wake();
  });

  // --- the visitor --------------------------------------------------------------------------------
  const tiles = front.querySelector<HTMLElement>('[data-part="roof"]');
  const lx = new Spring(0, 0, 60, 13);
  const ly = new Spring(0, 0, 60, 13);
  const point = (e: PointerEvent) => {
    if (fine.matches && !still.matches) {
      lx.to = (e.clientX / innerWidth - 0.5) * 260;
      ly.to = -(e.clientY / innerHeight - 0.5) * 150;
    }
    const x = e.clientX;
    const y = -(e.clientY + scrollY);
    if (roof && plan.roof && tiles) {
      const on = y > plan.roof.eave - 20 && y < plan.roof.ridge + 60 && e.pointerType === 'mouse';
      roof.point(on ? { x, y } : null);
      const under = on && roof.hit(x, y);
      tiles.style.cursor = under && (under.robot || under.hole !== undefined) ? 'pointer' : '';
    }
    stage.wake();
  };
  addEventListener('pointermove', point, { passive: true });
  stage.add((dt) => {
    const a = lx.step(dt);
    const b = ly.step(dt);
    stage.lean.x = lx.x;
    stage.lean.y = ly.x;
    return a || b;
  });
  const tell = () => roof && tiles?.dispatchEvent(new CustomEvent('told', { detail: { b: roof.bonked, p: roof.patched } }));
  const hit = (run: () => boolean | undefined) => {
    if (run()) tell();
    stage.wake();
  };
  tiles?.addEventListener('click', (e) => hit(() => roof?.press(e.clientX, -(e.clientY + scrollY))));
  front.querySelector('[data-bonk]')?.addEventListener('click', () => hit(() => live.some((l) => l.toy.bonk?.()) || roof?.bonk()));
  front.addEventListener('bonk', () => {
    if (roof) roof.bonked++;
    tell();
  });
  front.querySelector('[data-patch]')?.addEventListener('click', () => hit(() => roof?.patch()));
  stage.add((dt, now) => {
    if (!roof || stage.view.top > -plan.roof!.eave) return false;
    roof.step(dt, now);
    return !still.matches;
  });

  // --- the page changed size ------------------------------------------------------------------------
  const rebuild = () => {
    if (root.dataset.casa === 'off') return;
    furnish = raise();
    if (stage.standing) furnish(); // before that, the opening does it
  };
  let timer = 0;
  const resized = () => {
    clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (root.clientWidth !== w || Math.abs(front.offsetHeight - h) >= 2 || tall() !== high) rebuild();
    }, 120);
  };
  new ResizeObserver(resized).observe(front);
  addEventListener('resize', resized); // a window that only gets taller needs a taller drawing
  still.addEventListener('change', rebuild);

  // On the first visit the house starts as a flat drawing and gets its depth in front of you. After that it just stands there.
  const depth = shared.uDepth;
  let seen = true;
  try {
    seen = sessionStorage.getItem('casa') === '1';
    sessionStorage.setItem('casa', '1');
  } catch { /* private window */ }
  if (!still.matches && !seen) {
    let t = 0;
    depth.value = 0.04;
    settle(depth.value);
    const stop = stage.add((dt) => {
      t = Math.min(1, t + dt / 1.05);
      depth.value = 0.04 + 0.96 * out(clamp((t - 0.16) / 0.84));
      settle(depth.value);
      if (t < 1) return true;
      stop();
      return false;
    });
  }
  await compiled;
  if (stage.renderer.getContext().isContextLost()) throw new Error('the drawing was taken away');
  furnish(); // the windows change the page a little, so they come in the same breath as the switch
  stage.standing = true;
  stage.draw();
  stage.wake();
  root.dataset.casa = 'on';

  // The graphics driver can take the drawing away, on a phone for example while the page is in the background.
  // The flat house stands in until it is back.
  canvas.addEventListener('webglcontextlost', () => {
    for (const { toy } of live) toy.quit?.();
    clearHouse();
    root.dataset.casa = 'off';
  });
  canvas.addEventListener('webglcontextrestored', () => {
    root.dataset.casa = 'on';
    rebuild();
    stage.draw();
  });
  if (import.meta.env.DEV) Object.assign(window, { casa: { stage, shared, applyHour } }); // for tests
  return stage;
}

/** Lets the browser answer a click or a scroll between two heavy steps. */
const breathe = () => new Promise<void>((go) => {
  const { port1, port2 } = new MessageChannel();
  port1.onmessage = () => go();
  port2.postMessage(0);
});

/** The viewport with the browser's bars tucked away, so the canvas does not resize while you scroll. */
function tall() {
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;height:100lvh;visibility:hidden;pointer-events:none';
  document.body.append(probe);
  const h = probe.offsetHeight;
  probe.remove();
  return Math.max(h, innerHeight);
}
