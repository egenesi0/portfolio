// The three shaders of the house: flat paint, ink lines, and the pass that finds the shadows.
// They share one set of uniforms, so changing the hour changes everything at once.
import {
  DataTexture,
  FloatType,
  GLSL3,
  Matrix4,
  NearestFilter,
  RGBAFormat,
  ShaderMaterial,
  Vector2,
  Vector3,
  type IUniform,
} from 'three';
import { paintIndex, paintTexture } from './paints';

export const LAMPS = 16;

/** Roof tiles, four numbers each. First row of a pair: lift, tilt, hidden, spare. Second row: the hinge. */
const TILE_SIDE = 64;
export const MAX_TILES = (TILE_SIDE * TILE_SIDE) / 2;
export const tileData = new Float32Array(TILE_SIDE * TILE_SIDE * 4);
export const tileTexture = new DataTexture(tileData, TILE_SIDE, TILE_SIDE, RGBAFormat, FloatType);
tileTexture.minFilter = NearestFilter;
tileTexture.magFilter = NearestFilter;
tileTexture.needsUpdate = true;
/** Where a tile keeps its state, and where it keeps its hinge. */
export const tileSlot = (tile: number) => {
  const col = tile % TILE_SIDE;
  const row = Math.floor(tile / TILE_SIDE) * 2;
  return { state: (row * TILE_SIDE + col) * 4, hinge: ((row + 1) * TILE_SIDE + col) * 4 };
};

export const shared = {
  uPaint: { value: paintTexture },
  uTiles: { value: tileTexture },
  uRoof: { value: new Vector3(0, 0.6, 0.8) },
  uShadow: { value: null } as IUniform,
  uSun: { value: new Matrix4() },
  uSunDir: { value: new Vector3(-1, 1, 1).normalize() },
  uNight: { value: 0 },
  uDepth: { value: 1 },
  uLamp: { value: new Float32Array(LAMPS) },
  uView: { value: new Vector2(1440, 900) },
  uDpr: { value: 1 },
} satisfies Record<string, IUniform>;

const place = /* glsl */ `
uniform highp sampler2D uTiles;
uniform vec3 uRoof;
uniform float uDepth;
vec3 place(vec3 p, float tile) {
  if (tile < -0.5) return p;
  int id = int(tile + 0.5);
  ivec2 at = ivec2(id % ${TILE_SIDE}, (id / ${TILE_SIDE}) * 2);
  vec4 s = texelFetch(uTiles, at, 0);
  vec3 hinge = texelFetch(uTiles, at + ivec2(0, 1), 0).xyz;
  vec3 d = p - hinge;
  float c = cos(s.y), n = sin(s.y);
  d.yz = vec2(c * d.y + n * d.z, -n * d.y + c * d.z);
  return mix(hinge + d + uRoof * s.x, hinge, s.z);
}
vec4 world(vec3 p, float tile) {
  vec4 w = modelMatrix * vec4(place(p, tile), 1.0);
  w.z *= uDepth;
  return w;
}`;

export const faceMaterial = new ShaderMaterial({
  glslVersion: GLSL3,
  uniforms: shared,
  polygonOffset: true,
  polygonOffsetFactor: 1,
  polygonOffsetUnits: 1,
  vertexShader: /* glsl */ `
${place}
in vec3 look;
uniform sampler2D uPaint;
uniform vec3 uSunDir;
uniform float uNight;
uniform float uLamp[${LAMPS}];
flat out vec3 vLit;
flat out vec3 vShade;
flat out vec3 vHatch;
flat out float vFacing;
out vec3 vWorld;
vec3 paint(int tone) { return texelFetch(uPaint, ivec2(int(look.x + 0.5), tone), 0).rgb; }
void main() {
  vec4 w = world(position, look.z);
  vWorld = w.xyz;
  vec3 n = normalize(mat3(modelMatrix) * normal);
  vFacing = smoothstep(0.02, 0.1, dot(n, uSunDir));
  vLit = mix(paint(0), paint(2), uNight);
  vShade = mix(paint(1), paint(3), uNight);
  vHatch = vShade * mix(vec3(0.94, 0.92, 0.94), vec3(0.96), uNight);
  int lamp = int(look.y + 0.5);
  if (lamp > 0) {
    float side = 0.84 + 0.16 * smoothstep(-0.2, 0.6, n.z + max(n.y, 0.0));
    vec3 warm = paint(4) * side;
    float on = uLamp[lamp];
    vLit = mix(vLit, warm, on);
    vShade = mix(vShade, warm, on);
    vHatch = mix(vHatch, warm, on);
  }
  gl_Position = projectionMatrix * w;
}`,
  fragmentShader: /* glsl */ `
precision highp float;
uniform highp sampler2DShadow uShadow;
uniform mat4 uSun;
flat in vec3 vLit;
flat in vec3 vShade;
flat in vec3 vHatch;
flat in float vFacing;
in vec3 vWorld;
out vec4 colour;
void main() {
  float sun = vFacing;
  if (sun > 0.0) {
    vec3 s = (uSun * vec4(vWorld, 1.0)).xyz * 0.5 + 0.5;
    sun *= texture(uShadow, vec3(s.xy, s.z - 0.0016));
  }
  if (sun > 0.99) {
    colour = vec4(vLit, 1.0);
    return;
  }
  // Shade is hatched by hand, at the draughtsman's angle.
  float stroke = abs(fract((vWorld.x + vWorld.y + vWorld.z) * 0.11785) - 0.5) * 8.485;
  vec3 shade = mix(vHatch, vShade, smoothstep(0.3, 1.5, stroke));
  colour = vec4(mix(shade, vLit, sun), 1.0);
}`,
});

export const lineMaterial = new ShaderMaterial({
  glslVersion: GLSL3,
  uniforms: shared,
  transparent: true,
  depthWrite: false,
  vertexShader: /* glsl */ `
${place}
in vec3 from;
in vec3 to;
in vec3 pen;
uniform vec2 uView;
out float vAway;
flat out float vHalf;
void main() {
  vec4 a = projectionMatrix * world(from, pen.z);
  vec4 b = projectionMatrix * world(to, pen.z);
  vec2 half_ = uView * 0.5;
  vec2 sa = a.xy / a.w * half_;
  vec2 sb = b.xy / b.w * half_;
  vec2 along = sb - sa;
  float len = length(along);
  along = len > 0.001 ? along / len : vec2(1.0, 0.0);
  bool first = position.x < 0.5;
  vec4 c = first ? a : b;
  vHalf = pen.x * 0.5 / c.w;
  float reach = pen.y + vHalf * 0.6;
  vec2 s = first ? sa - along * reach : sb + along * reach;
  vAway = position.y * (vHalf + 0.75);
  s += vec2(-along.y, along.x) * vAway;
  // Two pixels nearer than the edge it belongs to, or that edge would cut it in half. Any more and it shows through things.
  float pull = (projectionMatrix[2][2] / projectionMatrix[2][3] - projectionMatrix[3][2]) * -projectionMatrix[2][3] * 2.1;
  gl_Position = vec4(s / half_ * c.w, c.z - pull, c.w);
}`,
  fragmentShader: /* glsl */ `
precision highp float;
uniform sampler2D uPaint;
uniform float uNight;
uniform float uDpr;
in float vAway;
flat in float vHalf;
out vec4 colour;
void main() {
  float a = clamp((vHalf - abs(vAway)) * uDpr + 0.5, 0.0, 1.0);
  if (a < 0.01) discard;
  vec3 ink = mix(texelFetch(uPaint, ivec2(${paintIndex.iron}, 0), 0).rgb, texelFetch(uPaint, ivec2(${paintIndex.iron}, 2), 0).rgb, uNight);
  colour = vec4(ink, a);
}`,
});

/** Same shapes, seen from the sun. Only the depth is kept. */
export const shadowMaterial = new ShaderMaterial({
  glslVersion: GLSL3,
  uniforms: shared,
  vertexShader: /* glsl */ `
${place}
in vec3 look;
void main() { gl_Position = projectionMatrix * world(position, look.z); }`,
  fragmentShader: /* glsl */ `
precision mediump float;
out vec4 colour;
void main() { colour = vec4(1.0); }`,
});
