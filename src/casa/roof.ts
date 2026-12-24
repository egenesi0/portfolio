// The roof, which is also Tegola: robots pry up the tiles, you bonk the robots and patch the holes.
import { Group, Vector3 } from 'three';
import { Ink, type P3 } from './ink';
import { shared, tileData, tileSlot, tileTexture, MAX_TILES } from './materials';
import type { Paint } from './paints';
import { chance } from './parts';
import { EYE_AT, robotHead } from './robot';
import { clamp, Spring } from './springs';
import { later } from './toys/toy';

export type RoofBox = { x0: number; x1: number; eave: number; ridge: number; page: number };

const OUT = 62; // the eaves stand this far out from the wall
const LEAN = 0.72; // depth gained per pixel of height

export class Roof {
  readonly group = new Group();
  readonly normal = new Vector3();
  private readonly rows: number;
  private readonly tw: number;
  private readonly tl: number;
  private readonly tiles: { x: number; v: number; lift: Spring; tilt: Spring; gone: boolean }[] = [];
  private readonly robots: Robot[] = [];
  private readonly loose: Loose[] = [];
  private pointer: { x: number; y: number } | null = null;
  private clock = 0;
  bonked = 0;
  patched = 0;
  onChange: () => void = () => {};

  constructor(readonly box: RoofBox, private readonly still: boolean, private readonly signal: AbortSignal) {
    const h = box.ridge - box.eave;
    const len = Math.hypot(1, LEAN);
    this.normal.set(0, LEAN / len, 1 / len);
    shared.uRoof.value.copy(this.normal);
    const wide = box.x1 - box.x0;
    this.tw = wide < 700 ? 38 : 48;
    this.tl = wide < 700 ? 31 : 38;
    this.rows = Math.max(3, Math.round(h / this.tl));
    this.tl = h / this.rows;
    this.build();
  }

  /** A point on the slope: x along the eaves, v up the slope measured in elevation, n away from the tiles. */
  at(x: number, v: number, n = 0): P3 {
    return [x, this.box.eave + v + this.normal.y * n, OUT - v * LEAN + this.normal.z * n];
  }

  private build() {
    const { x0, x1, eave, ridge } = this.box;
    const h = ridge - eave;
    const ink = new Ink();
    this.lay(ink);
    // boards under the tiles, seen where a tile is missing
    ink.poly([this.at(x0, 0, -3), this.at(x1, 0, -3), this.at(x1, h, -3), this.at(x0, h, -3)], 'hole', { lamp: 15 });
    for (let r = 0; r <= this.rows; r++) {
      const v = r * this.tl;
      ink.poly([this.at(x0, v, -2), this.at(x1, v, -2), this.at(x1, v + 6, -2), this.at(x0, v + 6, -2)], 'wood', { lamp: 15 });
    }
    // soffit, rafters and gutter
    ink.poly([[x0, eave - 3, 0], [x1, eave - 3, 0], [x1, eave - 3, OUT], [x0, eave - 3, OUT]], 'wood');
    ink.poly([[x0, eave - 12, OUT - 4], [x1, eave - 12, OUT - 4], [x1, eave + 1, OUT - 4], [x0, eave + 1, OUT - 4]], 'wood');
    for (let x = x0 + 14; x < x1; x += 46) ink.box(x, eave - 17, 0, 13, 14, OUT - 8, 'wood', { ink: 1.2, skip: 't' });
    ink.box(x0, eave - 12, OUT - 2, x1 - x0, 11, 13, 'plaster', { ink: 1.5 });
    ink.line([x0, eave - 8, OUT + 11], [x1, eave - 8, OUT + 11], 0.9);
    // ridge
    const rw = 58;
    for (let x = x0, i = 0; x < x1; x += rw, i++) {
      const [, y, z] = this.at(0, h, 0);
      ink.box(x, y - 6, z - 14, rw + 5, 17, 26 + (i % 2) * 3, i % 3 ? 'roof' : 'roofLight', { ink: 1.3 });
    }
    tileTexture.needsUpdate = true;
    this.group.add(ink.build());

    const count = x1 - x0 < 700 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      const robot = new Robot(i);
      robot.x = clamp(this.box.page * [0.14, 0.86, 0.5][i], 48, this.box.page - 48);
      robot.v = h * [0.42, 0.24, 0.1][i];
      this.robots.push(robot);
      this.group.add(robot.group);
    }
    for (let i = 0; i < 8; i++) {
      const piece = new Ink();
      this.tile(piece, -this.tw / 2, -this.tl / 2, -1, 'roof', true);
      const g = piece.build();
      g.visible = false;
      this.group.add(g);
      this.loose.push({ g, v: new Vector3(), spin: new Vector3(), life: 0 });
    }
    // two tiles are already missing when you arrive
    for (const [fx, fv] of x1 - x0 < 700 ? [[0.62, 0.55]] : [[0.32, 0.3], [0.7, 0.62]]) {
      const t = this.nearest(this.box.page * fx, h * fv);
      if (t >= 0) this.remove(t);
    }
    this.place();
  }

  /** Tiles from the ridge down. What the row above covers is then never painted twice. */
  private lay(ink: Ink) {
    const { x0, x1 } = this.box;
    let id = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      const shift = r % 2 ? this.tw / 2 : 0;
      for (let x = x0 - shift; x < x1 && id < MAX_TILES; x += this.tw) {
        const v = r * this.tl - 7;
        this.tile(ink, x, v, id, chance(id * 1.7) > 0.72 ? 'roofLight' : 'roof');
        const { state, hinge } = tileSlot(id);
        tileData.set(this.at(x, v + this.tl, 0), hinge);
        tileData.fill(0, state, state + 4);
        this.tiles.push({ x: x + this.tw / 2, v: v + this.tl / 2, lift: new Spring(0, 0, 260, 17), tilt: new Spring(0, 0, 260, 17), gone: false });
        id++;
      }
    }
  }

  /** One scale-shaped tile. With `loose` it is drawn around the origin, ready to fly. */
  private tile(ink: Ink, x: number, v: number, id: number, paint: Paint, loose = false) {
    const w = this.tw - 1.5;
    const l = this.tl * 1.42;
    const at = (a: number, b: number, n: number): P3 => (loose ? [x + a, v + b, n] : this.at(x + a, v + b, n + 8 - (b / l) * 9));
    const edge: [number, number][] = [];
    const n = 8;
    for (let i = 0; i <= n; i++) {
      const a = Math.PI * (i / n);
      edge.push([w / 2 - (Math.cos(a) * w) / 2, l * 0.4 - Math.sin(a) * l * 0.4]);
    }
    const look = { tile: id };
    ink.poly([...edge.map(([a, b]) => at(a, b, 0)), at(w, l, 0), at(0, l, 0)], paint, look);
    const old = ink.tile;
    ink.tile = id;
    for (let i = 0; i < edge.length - 1; i++) {
      const [a, b] = edge[i];
      const [c, d] = edge[i + 1];
      ink.poly([at(a, b, -5), at(c, d, -5), at(c, d, 0), at(a, b, 0)], 'roofUnder', look);
      ink.line(at(a, b, 0), at(c, d, 0), 1.3);
    }
    ink.line(at(0, l * 0.4, 0), at(0, l * 0.72, 0), 1.3);
    ink.line(at(w, l * 0.4, 0), at(w, l * 0.72, 0), 1.3);
    if (loose) {
      ink.path([at(0, l * 0.4, 0), at(0, l, 0), at(w, l, 0), at(w, l * 0.4, 0)], 1.3);
      ink.poly([at(0, l, -5), at(w, l, -5), ...edge.map(([a, b]) => at(a, b, -5)).reverse()], 'roofUnder', look);
    } else if (id >= 0 && chance(id * 3.1) > 0.8) {
      const s = 0.3 + chance(id) * 0.3;
      ink.line(at(w * s, l * 0.3, 0.3), at(w * (s + 0.2), l * 0.24, 0.3), 0.9);
    }
    ink.tile = old;
  }

  private nearest(x: number, v: number, want: (t: Roof['tiles'][number]) => boolean = () => true, reach = 1e9) {
    let best = -1;
    let near = reach;
    this.tiles.forEach((t, i) => {
      if (!want(t)) return;
      const d = Math.hypot(t.x - x, t.v - v);
      if (d < near) [near, best] = [d, i];
    });
    return best;
  }

  get holes() {
    return this.tiles.reduce((n, t) => n + (t.gone ? 1 : 0), 0);
  }

  private remove(i: number) {
    this.tiles[i].gone = true;
    tileData[tileSlot(i).state + 2] = 1;
    tileTexture.needsUpdate = true;
  }

  private pry(i: number) {
    const t = this.tiles[i];
    if (!t || t.gone) return;
    this.remove(i);
    const free = this.loose.find((l) => l.life <= 0);
    if (!free) return;
    free.g.position.set(...this.at(t.x, t.v, 14));
    free.g.rotation.set(-0.6, 0, 0);
    free.g.visible = true;
    free.life = 3.2;
    free.v.set((chance(this.clock + i) - 0.5) * 220, 330, 190);
    free.spin.set(5 + chance(i) * 5, (chance(i * 2) - 0.5) * 8, (chance(i * 3) - 0.5) * 9);
  }

  patch(i = this.tiles.findIndex((t) => t.gone)) {
    const t = this.tiles[i];
    if (!t?.gone) return false;
    t.gone = false;
    tileData[tileSlot(i).state + 2] = 0;
    if (!this.still) {
      t.lift.x = 90;
      t.lift.v = -300;
      t.tilt.x = -0.7;
    }
    this.patched++;
    this.write(i);
    this.onChange();
    return true;
  }

  bonk(robot: Robot | undefined = this.robots.find((r) => r.up)) {
    if (!robot?.up) return false;
    robot.bonk(this.still);
    this.bonked++;
    if (this.still) later(1800, this.signal, () => this.send(robot));
    this.onChange();
    return true;
  }

  /** With less motion nobody walks. The robot is simply back, somewhere else, and one more tile is off. */
  private send(robot: Robot) {
    // Of a few places, the one with the most room around it.
    const others = this.robots.filter((r) => r !== robot && r.up);
    const places = Array.from({ length: 6 }, (_, i) => 48 + (this.box.page - 96) * chance(performance.now() + i));
    const room = (x: number) => Math.min(...others.map((r) => Math.abs(r.x - x)));
    robot.land(this.box, places.sort((a, b) => room(b) - room(a))[0]);
    const i = this.holes < 7 ? this.nearest(robot.x + 58, robot.v + 16, (t) => !t.gone && t.x > 40 && t.x < this.box.page - 40, 70) : -1;
    if (i >= 0) this.remove(i);
    this.place();
    this.onChange();
  }

  /** What is under this point of the page: a robot, a hole, or just roof. */
  hit(x: number, y: number): { robot?: Robot; hole?: number } | null {
    for (const r of this.robots) {
      if (!r.up) continue;
      const [rx, ry] = this.at(r.x, r.v);
      if (Math.abs(x - rx) < 44 && y > ry - 14 && y < ry + 104) return { robot: r };
    }
    const v = y - this.box.eave;
    if (v < -10 || y > this.box.ridge + 10) return null;
    const hole = this.nearest(x, v, (t) => t.gone, 40);
    return hole >= 0 ? { hole } : {};
  }

  press(x: number, y: number) {
    const h = this.hit(x, y);
    if (!h) return false;
    if (h.robot) return this.bonk(h.robot);
    if (h.hole !== undefined) return this.patch(h.hole);
    return false;
  }

  point(p: { x: number; y: number } | null) {
    this.pointer = p;
  }

  private write(i: number) {
    const t = this.tiles[i];
    const s = tileSlot(i).state;
    tileData[s] = t.lift.x;
    tileData[s + 1] = t.tilt.x;
    tileTexture.needsUpdate = true;
  }

  private place() {
    for (const r of this.robots) r.group.position.set(...this.at(r.x, r.v, 7));
  }

  /** Runs only while the roof is on screen. */
  step(dt: number, now: number) {
    this.clock = now;
    const p = this.pointer;
    const reach = 120;
    for (let i = 0; i < this.tiles.length; i++) {
      const t = this.tiles[i];
      let to = 0;
      if (p && !this.still) {
        const d = Math.hypot(t.x - p.x, t.v + this.box.eave - p.y);
        if (d < reach) to = (1 - d / reach) ** 2;
      }
      t.lift.to = to * 13;
      t.tilt.to = -to * 0.5;
      if (t.lift.x !== t.lift.to || t.tilt.x !== t.tilt.to || t.lift.v || t.tilt.v) {
        t.lift.step(dt);
        t.tilt.step(dt);
        if (t.lift.x < -1) {
          t.lift.x = -1;
          t.lift.v *= -0.35;
        }
        this.write(i);
      }
    }
    for (const l of this.loose) {
      if (l.life <= 0) continue;
      l.life -= dt;
      l.v.y -= 1500 * dt;
      l.g.position.addScaledVector(l.v, dt);
      l.g.rotation.x += l.spin.x * dt;
      l.g.rotation.y += l.spin.y * dt;
      l.g.rotation.z += l.spin.z * dt;
      if (l.life <= 0) l.g.visible = false;
    }
    if (this.still) return;
    for (const r of this.robots) {
      const free = r.step(dt, now, p && { x: p.x, y: p.y }, this.box);
      if (free === 'look') {
        // choose a tile next to the robot, unless the roof is already in a bad way
        const side = chance(now + r.id) > 0.5 ? 1 : -1;
        const i = this.holes < 7 ? this.nearest(r.x + side * 58, r.v + 16, (t) => !t.gone && t.x > 40 && t.x < this.box.page - 40, 70) : -1;
        if (i >= 0) r.aim(i, side);
        else r.walk(this.box, now);
      } else if (free === 'pry') this.pry(r.target);
    }
    this.place();
  }
}

type Loose = { g: Group; v: Vector3; spin: Vector3; life: number };

/** A television on legs with one red eye, as in the game. */
class Robot {
  readonly group = new Group();
  private readonly body = new Group();
  private readonly head: Group;
  private readonly eye: Group;
  private readonly arm = new Group();
  private readonly legs = [new Group(), new Group()];
  private state: 'idle' | 'walk' | 'aim' | 'hit' | 'away' = 'idle';
  private t = 0;
  private wait = 1.5;
  private goal = 0;
  private side = 1;
  private spin = new Vector3();
  private fly = new Vector3();
  target = -1;
  x = 0;
  v = 0;
  private readonly tilt = new Spring(0, 0, 120, 11);
  private readonly squash = new Spring(1, 1, 320, 14);
  private readonly swing = new Spring(0.5, 0.5, 200, 16);
  private readonly ex = new Spring(0, 0, 90, 14);
  private readonly ey = new Spring(0, 0, 90, 14);

  constructor(readonly id: number) {
    this.wait = 1.4 + id * 1.9;
    const leg = new Ink();
    leg.whole = true;
    leg.box(-4, 0, -4, 8, 15, 8, 'robot', { ink: 1.3 });
    leg.box(-7, -3, -7, 14, 6, 18, 'blue', { ink: 1.3 });
    this.legs.forEach((l, i) => {
      l.add(leg.build());
      l.position.set(i ? 10 : -10, 0, 0);
      this.group.add(l);
    });
    const torso = new Ink();
    torso.whole = true;
    torso.box(-15, 14, -9, 30, 17, 18, 'robot', { ink: 1.4 });
    torso.box(-6, 18, 9, 12, 7, 2, 'orange', { ink: 1 });
    this.body.add(torso.build());
    ({ head: this.head, eye: this.eye } = robotHead());
    this.head.position.set(0, 31, 0);
    this.body.add(this.head);
    const a = new Ink();
    a.whole = true;
    a.box(-3.5, -3, -3, 7, 26, 7, 'robot', { ink: 1.3 });
    a.box(-3, 18, -1, 6, 34, 6, 'orange', { ink: 1.4 });
    a.path([[-3, 52, 5], [-10, 60, 5], [-8, 67, 5]], 3.4);
    a.path([[3, 52, 5], [10, 60, 5], [8, 67, 5]], 3.4);
    this.arm.add(a.build());
    this.arm.position.set(18, 24, 8);
    this.body.add(this.arm);
    this.group.add(this.body);
    this.pose(0);
  }

  get up() {
    return this.state !== 'hit' && this.state !== 'away';
  }

  aim(tile: number, side: number) {
    this.target = tile;
    this.side = side;
    this.state = 'aim';
    this.t = 0;
  }

  walk(box: RoofBox, now: number) {
    this.goal = clamp(this.x + (chance(now * 3 + this.id) - 0.5) * 420, 48, box.page - 48);
    this.state = 'walk';
    this.t = 0;
  }

  bonk(still: boolean) {
    this.state = 'hit';
    this.t = 0;
    this.squash.x = 0.45;
    this.fly.set((this.id % 2 ? 1 : -1) * 240, 520, 260);
    this.spin.set(3, 4, this.id % 2 ? -7 : 7);
    if (still) this.group.visible = false;
  }

  land(box: RoofBox, x: number) {
    this.x = x;
    this.v = this.home(box);
    this.state = 'idle';
    this.t = 0;
    this.squash.set(1);
    this.group.visible = true;
    this.pose(0);
  }

  /** Every robot has a row of the roof it works on. */
  private home(box: RoofBox) {
    return (box.ridge - box.eave) * [0.42, 0.24, 0.1][this.id % 3];
  }

  /** Returns 'look' when it wants something to do and 'pry' when the tile comes off. */
  step(dt: number, now: number, pointer: { x: number; y: number } | null, box: RoofBox): 'look' | 'pry' | void {
    this.t += dt;
    let say: 'look' | 'pry' | void = undefined;
    if (this.state === 'hit') {
      if (this.t > 0.1) {
        this.fly.y -= 1500 * dt;
        this.body.position.addScaledVector(this.fly, dt);
        this.body.rotation.x += this.spin.x * dt;
        this.body.rotation.z += this.spin.z * dt;
        this.legs.forEach((l, i) => {
          l.position.addScaledVector(this.fly, dt * (0.8 + i * 0.3));
          l.rotation.z += (i ? 9 : -8) * dt;
        });
      }
      if (this.t > 1.8) {
        this.state = 'away';
        this.t = 0;
        this.wait = 2.5 + chance(now) * 3;
        this.group.visible = false;
      }
    } else if (this.state === 'away') {
      if (this.t > this.wait) {
        // back over the ridge, somewhere else
        this.body.position.set(0, 0, 0);
        this.body.rotation.set(0, 0, 0);
        this.legs.forEach((l, i) => { l.position.set(i ? 10 : -10, 0, 0); l.rotation.z = 0; });
        this.x = 48 + (box.page - 96) * chance(now * 7);
        this.v = box.ridge - box.eave;
        this.goal = this.x;
        this.squash.set(1);
        this.group.visible = true;
        this.state = 'walk';
        this.t = 0;
      }
    } else if (this.state === 'walk') {
      const dx = this.goal - this.x;
      const dv = this.home(box) - this.v;
      this.x += clamp(dx, -62 * dt, 62 * dt);
      this.v += clamp(dv, -70 * dt, 70 * dt);
      this.tilt.to = clamp(-dx / 200, -0.1, 0.1);
      const step = Math.sin(this.t * 13);
      this.legs[0].position.y = Math.max(0, step) * 7;
      this.legs[1].position.y = Math.max(0, -step) * 7;
      this.body.position.y = Math.abs(step) * 2.5;
      if (Math.abs(dx) < 2 && Math.abs(dv) < 2) {
        this.state = 'idle';
        this.t = 0;
        this.wait = 1.2 + chance(now + this.id) * 2.5;
        this.legs.forEach((l) => (l.position.y = 0));
        this.tilt.to = 0;
      }
    } else if (this.state === 'aim') {
      // Arm goes up slowly, so you can see it coming, then down at once.
      this.swing.to = this.t < 0.95 ? 0.1 : -this.side * 2.1;
      this.tilt.to = this.t < 0.95 ? this.side * 0.16 : -this.side * 0.3;
      if (this.t > 1.1 && this.target >= 0) {
        say = 'pry';
        this.squash.x = 0.86;
      }
      if (this.t > 1.5) {
        this.state = 'idle';
        this.t = 0;
        this.wait = 1.6 + chance(now * 2 + this.id) * 3;
        this.swing.to = 0.5;
        this.tilt.to = 0;
        this.target = -1;
      }
    } else if (this.t > this.wait) say = 'look';
    if (say === 'pry') setTimeout(() => (this.target = -1));

    // The eye follows you.
    if (pointer) {
      const dx = pointer.x - this.x;
      const dy = pointer.y - (box.eave + this.v + 55);
      const far = Math.hypot(dx, dy) || 1;
      this.ex.to = (dx / far) * Math.min(9, far / 12);
      this.ey.to = (dy / far) * Math.min(6, far / 14);
    } else {
      this.ex.to = Math.sin(now * 0.7 + this.id * 2) * 7;
      this.ey.to = 0;
    }
    for (const s of [this.tilt, this.squash, this.swing, this.ex, this.ey]) s.step(dt);
    this.pose(now);
    return say;
  }

  private pose(now: number) {
    if (this.up) this.body.rotation.z = this.tilt.x;
    this.head.rotation.z = Math.sin(now * 1.7 + this.id) * 0.035;
    this.body.scale.set(2 - this.squash.x, this.squash.x, 2 - this.squash.x);
    this.arm.rotation.z = -this.swing.x;
    this.eye.position.set(EYE_AT[0] + this.ex.x, EYE_AT[1] + this.ey.x, EYE_AT[2]);
  }
}
