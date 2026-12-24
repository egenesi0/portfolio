// The stage: one canvas that scrolls with the page, a viewer standing in front of the wall, and the sun.
// One unit is one CSS pixel on the wall (z = 0), so a window drawn here sits exactly on its box in the page.
import {
  BufferGeometry,
  Camera,
  Color,
  DepthTexture,
  LessEqualCompare,
  LinearFilter,
  LinearSRGBColorSpace,
  Matrix4,
  Mesh,
  Scene,
  UnsignedIntType,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { faceMaterial, lineMaterial, shadowMaterial, shared } from './materials';

/** Something that moves. Return true while it needs another frame. */
export type Actor = (dt: number, now: number) => boolean | void;

export const EYE = 1700; // how far the viewer stands from the wall
const NEAR = 240; // close, because the road runs almost to the visitor's feet
const FAR = 5200;
const DEEP = 700; // the shadow pass covers this much in front of and behind the wall
const SHADOW = 2048;

/** A colour exactly as picked, with no conversion. */
const raw = (hex: number) => new Color().setHex(hex, LinearSRGBColorSpace);

export class Stage {
  readonly scene = new Scene();
  readonly camera = new Camera();
  readonly renderer: WebGLRenderer;
  private readonly sun = new Camera();
  private readonly shadow: WebGLRenderTarget;
  private readonly actors = new Map<Actor, boolean>();
  private frame = 0;
  private last = 0;
  private scale = 1;
  private slow = 0;
  private width = 0;
  private height = 0;
  private margin = 0;
  private pageHeight = 0;
  private stopped = false;
  /** Nothing is drawn before the whole house stands. */
  standing = false;
  /** Where the viewer leans, in pixels. */
  readonly lean = { x: 0, y: 0 };
  /** How far along the wall a pixel of depth throws its shadow: right, and down. */
  readonly rake = { x: 1, y: 1 };
  /** 1 is the real distance. Below 1 the viewer walks up to `focus`. */
  readonly zoom = { amount: 1, x: 0, y: 0 };
  readonly sky = { day: raw(0x8fd19e), night: raw(0x1b2a4e) };
  private readonly clear = new Color();

  constructor(readonly canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = LinearSRGBColorSpace; // colours are written as picked
    this.renderer.autoClear = false;
    const depth = new DepthTexture(SHADOW, SHADOW, UnsignedIntType);
    depth.compareFunction = LessEqualCompare;
    depth.minFilter = LinearFilter;
    depth.magFilter = LinearFilter;
    this.shadow = new WebGLRenderTarget(SHADOW, SHADOW, { depthTexture: depth, generateMipmaps: false });
    shared.uShadow.value = depth;
    this.camera.layers.enable(1);
    for (const c of [this.camera, this.sun]) {
      c.matrixAutoUpdate = false;
      c.matrixWorldAutoUpdate = false;
    }
    addEventListener('scroll', this.wake, { passive: true });
    document.addEventListener('visibilitychange', this.wake);
  }

  /** Has the graphics driver compile the shaders on its own time, while the house is being measured and built. */
  async compile() {
    const scene = new Scene();
    const add = (m: Mesh['material']) => scene.add(new Mesh(new BufferGeometry(), m));
    add(faceMaterial);
    add(lineMaterial);
    const drawn = this.renderer.compileAsync(scene, this.camera);
    scene.clear();
    add(shadowMaterial);
    this.renderer.setRenderTarget(this.shadow);
    const cast = this.renderer.compileAsync(scene, this.sun);
    this.renderer.setRenderTarget(null);
    await Promise.all([drawn, cast]);
  }

  resize(viewportHeight: number, pageHeight: number) {
    this.width = document.documentElement.clientWidth;
    this.pageHeight = pageHeight;
    this.margin = Math.round(viewportHeight * 0.1);
    this.height = Math.min(viewportHeight + this.margin * 2, pageHeight);
    this.applySize();
  }

  private applySize() {
    const dpr = Math.min(devicePixelRatio || 1, 2) * this.scale;
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(this.width, this.height, true);
    shared.uView.value.set(this.width, this.height);
    shared.uDpr.value = dpr;
    this.wake();
  }

  /** True when the visitor has scrolled past the house. */
  get away() {
    return scrollY > this.pageHeight;
  }

  /** `always` is for the few things that go on while the house is out of sight. */
  add(actor: Actor, always = false) {
    this.actors.set(actor, always);
    this.wake();
    return () => this.actors.delete(actor);
  }

  /** Ask for a frame. Nothing is drawn while nothing changes. */
  wake = () => {
    if (this.frame || this.stopped || !this.standing || document.hidden) return;
    this.frame = requestAnimationFrame(this.tick);
  };

  private tick = (now: number) => {
    this.frame = 0;
    const away = this.away;
    const gap = this.last ? now - this.last : 16;
    const dt = Math.min(gap, 50) / 1000;
    let busy = false;
    this.aim();
    for (const [act, always] of [...this.actors]) if ((always || !away) && act(dt, now / 1000)) busy = true;
    if (busy) this.watch(gap); // before drawing, because a canvas that changes size is empty
    if (!away) this.draw();
    this.last = busy ? now : 0;
    if (busy) this.wake();
  };

  /** If the machine cannot keep up, draw fewer pixels instead of fewer frames. */
  private watch(gap: number) {
    this.slow = gap > 21 && gap < 200 ? this.slow + 1 : Math.max(0, this.slow - 0.5);
    if (this.slow > 24 && this.scale > 0.6) {
      this.scale = Math.max(0.6, this.scale - 0.15);
      this.slow = 0;
      this.applySize();
    }
  }

  /** The strip of page the canvas covers right now, in page pixels. */
  view = { top: 0, bottom: 0, left: 0, right: 0 };

  /** Chooses the strip for the next frame. What moves asks for it, so it comes first. */
  private aim() {
    const top = Math.max(0, Math.min(this.pageHeight - this.height, scrollY - this.margin)); // never past the end of the house
    this.view = { top, bottom: top + this.height, left: 0, right: this.width };
  }

  draw() {
    this.aim();
    const { top } = this.view;
    this.canvas.style.transform = `translate3d(0,${top}px,0)`;

    const z = this.zoom.amount;
    const cx = this.width / 2 + (this.zoom.x - this.width / 2) * (1 - z);
    const middle = -(top + this.height / 2);
    const cy = middle + (this.zoom.y - middle) * (1 - z);
    const eyeX = cx + this.lean.x;
    const eyeY = -(scrollY + innerHeight / 2) * z + this.zoom.y * (1 - z) + this.lean.y;
    this.look(this.camera, cx, cy, (this.width / 2) * z, (this.height / 2) * z, eyeX, eyeY, EYE * (0.35 + 0.65 * z));

    // The sun only has to see what the viewer sees, plus what throws a shadow into it.
    const sx = this.rake.x;
    const sy = this.rake.y;
    const hw = this.width / 2 + 40;
    const hh = this.height / 2 + 40;
    const m = this.sun.projectionMatrix;
    // prettier-ignore
    m.set(
      1 / hw, 0, sx / hw, -cx / hw,
      0, 1 / hh, -sy / hh, -middle / hh,
      0, 0, -1 / DEEP, 0,
      0, 0, 0, 1,
    );
    this.sun.projectionMatrixInverse.copy(m).invert();
    (shared.uSun.value as Matrix4).copy(m);
    shared.uSunDir.value.set(-sx, sy, 1).normalize();

    const r = this.renderer;
    this.scene.overrideMaterial = shadowMaterial;
    r.setRenderTarget(this.shadow);
    r.clear(true, true, false);
    r.render(this.scene, this.sun);
    this.scene.overrideMaterial = null;
    r.setRenderTarget(null);
    r.setClearColor(this.clear.lerpColors(this.sky.day, this.sky.night, shared.uNight.value), 1);
    r.clear(true, true, false);
    r.render(this.scene, this.camera);
  }

  /** A window onto the wall: the frame never moves on z = 0, only the depth behind and in front of it does. */
  private look(camera: Camera, cx: number, cy: number, hw: number, hh: number, ex: number, ey: number, d: number) {
    const near = NEAR * (d / EYE);
    const a = (FAR + near) / (FAR - near);
    const b = (2 * FAR * near) / (FAR - near);
    // prettier-ignore
    camera.projectionMatrix.set(
      1 / hw, 0, -(ex - cx) / d / hw, -cx / hw,
      0, 1 / hh, -(ey - cy) / d / hh, -cy / hh,
      0, 0, -a / d, a - b / d,
      0, 0, -1 / d, 1,
    );
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  /** Where a point of the scene lands on the page, in page pixels. For labels that ride on moving things. */
  project(x: number, y: number, z: number): [number, number] {
    const eyeX = this.width / 2 + this.lean.x;
    const eyeY = -(scrollY + innerHeight / 2) + this.lean.y;
    const k = EYE / (EYE - z * shared.uDepth.value);
    return [eyeX + (x - eyeX) * k, -(eyeY + (y - eyeY) * k)];
  }

  dispose() {
    this.stopped = true;
    cancelAnimationFrame(this.frame);
    removeEventListener('scroll', this.wake);
    document.removeEventListener('visibilitychange', this.wake);
    this.shadow.dispose();
    this.renderer.dispose();
  }
}
