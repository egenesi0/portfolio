// Springs: every moving part of the house uses these, so any movement can change its mind halfway.
export class Spring {
  v = 0;
  constructor(public x = 0, public to = x, public stiff = 170, public damp = 20) {}
  step(dt: number) {
    // Two small steps are steadier than a big one when a frame is late.
    const h = dt / 2;
    for (let i = 0; i < 2; i++) {
      this.v += (this.stiff * (this.to - this.x) - this.damp * this.v) * h;
      this.x += this.v * h;
    }
    if (Math.abs(this.v) < 0.001 && Math.abs(this.to - this.x) < 0.001) {
      this.x = this.to;
      this.v = 0;
      return false;
    }
    return true;
  }
  set(x: number) {
    this.x = this.to = x;
    this.v = 0;
  }
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
/** cubic-bezier(0.77, 0, 0.175, 1), near enough: for things that travel. */
export const inOut = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
export const out = (t: number) => 1 - (1 - t) ** 4;
