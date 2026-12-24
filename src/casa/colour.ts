// OKLCH, so that colours of different hues can share one lightness, and text on them stays readable.
type RGB = [number, number, number];

function linear(l: number, c: number, h: number): RGB {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const L = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const M = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const S = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.7076147010 * S,
  ];
}
const inside = (c: RGB) => c.every((v) => v >= -0.0005 && v <= 1.0005);
const encode = (v: number) => {
  const x = Math.min(1, Math.max(0, v));
  return Math.round((x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055) * 255);
};

/** Lightness 0 to 1, chroma 0 to about 0.3, hue in degrees. Too much chroma is lowered until the screen can show it. */
export function oklch(l: number, c: number, h: number): string {
  let lo = 0;
  let hi = c;
  if (!inside(linear(l, c, h))) {
    for (let i = 0; i < 14; i++) {
      const m = (lo + hi) / 2;
      if (inside(linear(l, m, h))) lo = m;
      else hi = m;
    }
  } else lo = c;
  return '#' + linear(l, lo, h).map((v) => encode(v).toString(16).padStart(2, '0')).join('');
}

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
