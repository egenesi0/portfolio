// Every colour in the house. Each paint has five tones:
// day in the sun, day in the shade, night in the moonlight, night in the shade, and lit by a lamp.
// Only the sky, in stage.ts, and what the visitor mixes in Color and Palette are not in this list.
import { DataTexture, NearestFilter, RGBAFormat, SRGBColorSpace, UnsignedByteType } from 'three';

export type Tones = [day: string, dayShade: string, night: string, nightShade: string, lamp: string];

const PAINTS = {
  wall: ['#f5b83d', '#d98f2b', '#3f4a86', '#2f376b', '#f7b65a'],
  wallTrim: ['#ffe2a1', '#eab45c', '#56619c', '#3d4678', '#ffd48a'],
  plaster: ['#e69a4d', '#c4753a', '#4a4b80', '#363766', '#e79a55'],
  stone: ['#e9dfc6', '#b8a58e', '#4f5984', '#39426c', '#f2d3a0'],
  stoneDark: ['#b9ab93', '#8d7a6d', '#454e78', '#333b62', '#c9a274'],
  plaque: ['#fff6e2', '#e2cfb4', '#39426c', '#2c345c', '#fff0cc'],
  road: ['#9a90a6', '#7b7089', '#33365f', '#282a50', '#9a90a6'],
  shutter: ['#20644b', '#134233', '#1a3f4b', '#122c3a', '#2c7a55'],
  shutterEdge: ['#2f7d5f', '#1a5140', '#235060', '#183a49', '#3f9068'],
  iron: ['#1d1633', '#1d1633', '#100d22', '#100d22', '#2a1c33'],
  roof: ['#d9573a', '#a93a34', '#7a3c5c', '#552a4c', '#e8703f'],
  roofLight: ['#e76f48', '#bb4637', '#874766', '#613053', '#f28a52'],
  roofUnder: ['#6b2a33', '#4a1f2e', '#3a1f3c', '#2a1731', '#8a3c32'],
  hole: ['#2b1a38', '#2b1a38', '#17112a', '#17112a', '#4b2a33'],
  sign: ['#1d1633', '#1d1633', '#ffd27a', '#ffd27a', '#ffd27a'],
  signSide: ['#2f7d5f', '#1a5140', '#c9713c', '#8f4a3c', '#e08a44'],
  room: ['#3c3358', '#2a2342', '#231f42', '#1a1734', '#f2a24e'],
  roomBack: ['#4b4068', '#3a3155', '#2a2650', '#211d42', '#ffc873'],
  roomFloor: ['#5c4a63', '#43365a', '#2c264c', '#221d3e', '#cf7f45'],
  glass: ['#cfeee0', '#9bcdbd', '#33406f', '#28335c', '#ffe3a6'],
  paper: ['#fff6e2', '#e2cfb4', '#8790b8', '#626b97', '#fff0cc'],
  wood: ['#a8643b', '#7d432f', '#4c3452', '#382742', '#c07a42'],
  leaf: ['#3f8f5b', '#256648', '#22505a', '#183a48', '#57a35f'],
  leafLight: ['#8fd19e', '#58a878', '#33707a', '#245362', '#a8dc93'],
  red: ['#e0452f', '#a92d31', '#7d3057', '#58214a', '#f05c37'],
  blue: ['#3d63c9', '#2b4493', '#33479a', '#25346f', '#5a7be0'],
  denim: ['#9db8f2', '#6d8bd2', '#3d56ad', '#2c3f82', '#b4c9f5'],
  yellow: ['#ffd046', '#e09c2a', '#b98a4e', '#83603f', '#ffdf7a'],
  white: ['#fffaf0', '#dccbb6', '#a3abd0', '#747da9', '#fff4d8'],
  skyFar: ['#81c892', '#81c892', '#22345f', '#22345f', '#22345f'],
  skyNear: ['#6fb983', '#6fb983', '#1a2850', '#1a2850', '#1a2850'],
  cloud: ['#b9e4c0', '#b9e4c0', '#2a3c69', '#2a3c69', '#2a3c69'],
  moon: ['#8fd19e', '#8fd19e', '#fff1cf', '#fff1cf', '#fff1cf'],
  screen: ['#12241c', '#12241c', '#0e1d18', '#0e1d18', '#12241c'],
  vinyl: ['#1d1633', '#1d1633', '#17112a', '#17112a', '#1d1633'],
  vinylShine: ['#4a4166', '#3a3155', '#332c52', '#282143', '#5a4a66'],
  led: ['#8fd19e', '#8fd19e', '#a8f0b8', '#a8f0b8', '#a8f0b8'],
  pane: ['#e0755f', '#b55a4a', '#7d4a58', '#5c3746', '#ec8068'],
  paneOdd: ['#f0907a', '#c26f5f', '#8a5764', '#66404f', '#f79a84'],
  stripe1: ['#8fd19e', '#6fae80', '#4f7f7a', '#3a6166', '#a2dba6'],
  stripe2: ['#1b4332', '#14342a', '#173540', '#102832', '#2a5a42'],
  stripe3: ['#f5b83d', '#d98f2b', '#8a6a55', '#675046', '#ffcb66'],
  stripe4: ['#d9573a', '#a93a34', '#7a3c5c', '#552a4c', '#ec6d48'],
  stripe5: ['#fff1cf', '#e0cba4', '#8d91b4', '#686d95', '#fff4da'],
  teal: ['#86d0c0', '#4f9d95', '#4f7fa0', '#365c7f', '#b9d9a8'],
  tealDark: ['#4f9d95', '#37767a', '#365c7f', '#264462', '#86b58d'],
  orange: ['#f08a3c', '#c46a34', '#9a5a55', '#6e4048', '#ff9f4a'],
  robot: ['#3a3f5e', '#272a45', '#2a2e52', '#1e213f', '#4d4f6b'],
  robotEye: ['#ff5a4a', '#ff5a4a', '#ff6a55', '#ff6a55', '#ff6a55'],
  catEye: ['#ffd046', '#ffd046', '#c9f06a', '#c9f06a', '#ffd046'],
  cat: ['#2a2140', '#1d1633', '#17122b', '#100d22', '#3a2b47'],
} satisfies Record<string, Tones>;

export type Paint = keyof typeof PAINTS;

export const paintNames = Object.keys(PAINTS) as Paint[];
export const paintIndex = Object.fromEntries(paintNames.map((n, i) => [n, i])) as Record<Paint, number>;
export const PAINT_COUNT = paintNames.length;
export const TONES = 5;

const bytes = new Uint8Array(PAINT_COUNT * TONES * 4);

const write = (paint: number, tone: number, hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  bytes.set([n >> 16, (n >> 8) & 255, n & 255, 255], (tone * PAINT_COUNT + paint) * 4);
};
paintNames.forEach((name, i) => PAINTS[name].forEach((hex, tone) => write(i, tone, hex)));

/** One pixel per tone: paints across, tones down. */
export const paintTexture = new DataTexture(bytes, PAINT_COUNT, TONES, RGBAFormat, UnsignedByteType);
paintTexture.magFilter = NearestFilter;
paintTexture.minFilter = NearestFilter;
// The scene is flat colour, mixed and written as is, so no colour space conversion anywhere.
paintTexture.colorSpace = '' as typeof SRGBColorSpace;
paintTexture.needsUpdate = true;

/** Repaint one paint while the page runs. `null` puts the original back. */
export function repaint(name: Paint, tones: Partial<Record<0 | 1 | 2 | 3 | 4, string>> | null) {
  const i = paintIndex[name];
  PAINTS[name].forEach((hex, tone) => write(i, tone, tones?.[tone as 0] ?? hex));
  paintTexture.needsUpdate = true;
}

/** Several paints at once, over time: 0 is how they are now, 1 how they should be. */
export function fade(goals: Partial<Record<Paint, Tones | null>>) {
  const names = Object.keys(goals) as Paint[];
  const was = bytes.slice();
  for (const name of names) repaint(name, goals[name] ?? null);
  const goal = bytes.slice();
  const cells = names.flatMap((name) => Array.from({ length: TONES }, (_, tone) => (tone * PAINT_COUNT + paintIndex[name]) * 4));
  return (t: number) => {
    for (const c of cells) for (let k = c; k < c + 3; k++) bytes[k] = was[k] + (goal[k] - was[k]) * t;
    paintTexture.needsUpdate = true;
  };
}
