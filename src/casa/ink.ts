// The drawing kit. You add flat shapes and ink lines, then `build()` turns them into two meshes.
// Units are CSS pixels: x to the right, y up, z out of the wall towards the visitor.
import {
  Box3,
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShapeUtils,
  Sphere,
  Vector2,
  Vector3,
} from 'three';
import { faceMaterial, lineMaterial } from './materials';
import { paintIndex, type Paint } from './paints';

export type P3 = [number, number, number];
type Look = {
  /** Which lamp lights this surface at night. 0 is none. */
  lamp?: number;
  /** Tile number, for the roof tiles that move on their own. */
  tile?: number;
};

const LINE_QUAD = [0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0];

export class Ink {
  private pos: number[] = [];
  private nor: number[] = [];
  private look: number[] = [];
  private idx: number[] = [];
  private from: number[] = [];
  private to: number[] = [];
  private pen: number[] = [];

  /** Default lamp for everything added from now on. */
  lamp = 0;
  /** Default tile number for everything added from now on. */
  tile = -1;
  /** Boxes get a back as well. Only for things that turn round, nobody sees it on the others. */
  whole = false;

  tri(a: P3, b: P3, c: P3, paint: Paint, look: Look = {}) {
    this.poly([a, b, c], paint, look);
  }

  /** A flat, convex shape. Points go counter-clockwise seen from outside. */
  poly(points: P3[], paint: Paint, look: Look = {}) {
    const [a, b, c] = points;
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1;
    nx /= l; ny /= l; nz /= l;
    const base = this.pos.length / 3;
    for (const p of points) {
      this.pos.push(...p);
      this.nor.push(nx, ny, nz);
      this.look.push(paintIndex[paint], look.lamp ?? this.lamp, look.tile ?? this.tile);
    }
    for (let i = 1; i < points.length - 1; i++) this.idx.push(base, base + i, base + i + 1);
  }

  /** An ink line. `weight` is in CSS pixels. `over` lets both ends run past the corner, as a draughtsman does. */
  line(a: P3, b: P3, weight = 1.4, over = 0) {
    this.from.push(...a);
    this.to.push(...b);
    this.pen.push(weight, over, this.tile);
  }

  path(points: P3[], weight = 1.4, closed = false) {
    for (let i = 0; i < points.length - 1; i++) this.line(points[i], points[i + 1], weight);
    if (closed) this.line(points[points.length - 1], points[0], weight);
  }

  /** A box from its lower left back corner. */
  box(x: number, y: number, z: number, w: number, h: number, d: number, paint: Paint, o: Look & { ink?: number; side?: Paint; over?: number; skip?: string } = {}) {
    const X = x + w, Y = y + h, Z = z + d;
    const side = o.side ?? paint;
    const skip = o.skip ?? '';
    this.poly([[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], paint, o);
    if (!skip.includes('t')) this.poly([[x, Y, Z], [X, Y, Z], [X, Y, z], [x, Y, z]], side, o);
    if (!skip.includes('b')) this.poly([[x, y, z], [X, y, z], [X, y, Z], [x, y, Z]], side, o);
    if (!skip.includes('l')) this.poly([[x, y, z], [x, y, Z], [x, Y, Z], [x, Y, z]], side, o);
    if (!skip.includes('r')) this.poly([[X, y, Z], [X, y, z], [X, Y, z], [X, Y, Z]], side, o);
    if (this.whole) this.poly([[X, y, z], [x, y, z], [x, Y, z], [X, Y, z]], side, o);
    const w0 = o.ink ?? 1.4;
    if (w0 <= 0) return;
    const v = o.over ?? 0;
    this.line([x, y, Z], [X, y, Z], w0, v);
    this.line([X, y, Z], [X, Y, Z], w0, v);
    this.line([X, Y, Z], [x, Y, Z], w0, v);
    this.line([x, Y, Z], [x, y, Z], w0, v);
    this.line([x, y, z], [x, y, Z], w0);
    this.line([X, y, z], [X, y, Z], w0);
    this.line([x, Y, z], [x, Y, Z], w0);
    this.line([X, Y, z], [X, Y, Z], w0);
    this.line([x, Y, z], [X, Y, z], w0);
    this.line([x, y, z], [X, y, z], w0);
    this.line([x, y, z], [x, Y, z], w0);
    this.line([X, y, z], [X, Y, z], w0);
  }

  /** A flat outline (with holes) pushed out from `z` by `d`. The first contour is the outside. */
  extrude(outline: Vector2[], holes: Vector2[][], z: number, d: number, paint: Paint, o: Look & { ink?: number; side?: Paint; crease?: number; back?: boolean } = {}) {
    if (ShapeUtils.isClockWise(outline)) outline = outline.slice().reverse();
    holes = holes.map((h) => (ShapeUtils.isClockWise(h) ? h : h.slice().reverse()));
    const all = [outline, ...holes];
    const flat = all.flat();
    const front = z + d;
    const base = this.pos.length / 3;
    const lamp = o.lamp ?? this.lamp;
    const tile = o.tile ?? this.tile;
    for (const p of flat) {
      this.pos.push(p.x, p.y, front);
      this.nor.push(0, 0, 1);
      this.look.push(paintIndex[paint], lamp, tile);
    }
    for (const t of ShapeUtils.triangulateShape(outline, holes)) this.idx.push(base + t[0], base + t[1], base + t[2]);
    const w = o.ink ?? 1.4;
    const crease = Math.cos(((o.crease ?? 30) * Math.PI) / 180);
    for (const ring of all) {
      const n = ring.length;
      for (let i = 0; i < n; i++) {
        const a = ring[i], b = ring[(i + 1) % n], c = ring[(i + 2) % n];
        this.poly([[a.x, a.y, z], [b.x, b.y, z], [b.x, b.y, front], [a.x, a.y, front]], o.side ?? paint, o);
        if (w > 0) {
          this.line([a.x, a.y, front], [b.x, b.y, front], w);
          if (o.back) this.line([a.x, a.y, z], [b.x, b.y, z], w);
          const ux = b.x - a.x, uy = b.y - a.y, vx = c.x - b.x, vy = c.y - b.y;
          const turn = (ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy) || 1);
          if (turn < crease) this.line([b.x, b.y, z], [b.x, b.y, front], w);
        }
      }
    }
  }

  /** A round bar or pot: rings of radius r(t) between two heights. Axis is vertical. */
  lathe(x: number, z: number, rings: [y: number, r: number][], paint: Paint, o: Look & { ink?: number; sides?: number; capTop?: Paint } = {}) {
    const n = o.sides ?? 12;
    const at = (y: number, r: number, i: number): P3 => {
      const a = (i / n) * Math.PI * 2;
      return [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
    };
    for (let k = 0; k < rings.length - 1; k++) {
      const [y0, r0] = rings[k], [y1, r1] = rings[k + 1];
      for (let i = 0; i < n; i++) this.poly([at(y0, r0, i + 1), at(y0, r0, i), at(y1, r1, i), at(y1, r1, i + 1)], paint, o);
    }
    const [yt, rt] = rings[rings.length - 1];
    if (rt > 0) this.poly(Array.from({ length: n }, (_, i) => at(yt, rt, n - i)), o.capTop ?? paint, o);
    const w = o.ink ?? 1.4;
    if (w <= 0) return;
    for (const [y, r] of rings) if (r > 0) this.path(Array.from({ length: n }, (_, i) => at(y, r, i)), w, true);
    // The left and right outline, good enough for a viewer who stands in front.
    for (let k = 0; k < rings.length - 1; k++)
      for (const s of [-1, 1]) this.line([x + s * rings[k][1], rings[k][0], z], [x + s * rings[k + 1][1], rings[k + 1][0], z], w);
  }

  private bounds() {
    const box = new Box3();
    const p = new Vector3();
    for (const list of [this.from, this.to]) for (let i = 0; i < list.length; i += 3) box.expandByPoint(p.fromArray(list, i));
    return box.getBoundingSphere(new Sphere());
  }

  get empty() {
    return this.idx.length === 0 && this.pen.length === 0;
  }

  build(): Group {
    const group = new Group();
    if (this.idx.length) {
      const g = new BufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(this.pos, 3));
      g.setAttribute('normal', new Float32BufferAttribute(this.nor, 3));
      g.setAttribute('look', new Float32BufferAttribute(this.look, 3));
      g.setIndex(this.idx);
      const mesh = new Mesh(g, faceMaterial);
      group.add(mesh);
    }
    if (this.pen.length) {
      const g = new InstancedBufferGeometry();
      g.setAttribute('position', new Float32BufferAttribute(LINE_QUAD, 3)); // its own copy: throwing one drawing away must not break the others
      g.setIndex([0, 1, 2, 0, 2, 3]);
      g.setAttribute('from', new InstancedBufferAttribute(new Float32Array(this.from), 3));
      g.setAttribute('to', new InstancedBufferAttribute(new Float32Array(this.to), 3));
      g.setAttribute('pen', new InstancedBufferAttribute(new Float32Array(this.pen), 3));
      g.instanceCount = this.pen.length / 3;
      const mesh = new Mesh(g, lineMaterial);
      g.boundingSphere = this.bounds();
      mesh.renderOrder = 1;
      mesh.layers.set(1); // lines cast no shadow
      group.add(mesh);
    }
    return group;
  }
}
