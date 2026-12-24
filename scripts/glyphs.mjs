// Turns letters of Mattone Black into plain outlines the scene can extrude.
// Run with `npm run glyphs` after changing LETTERS. Writes src/casa/glyphs.json.
import { readFileSync, writeFileSync } from 'node:fs';
import opentype from 'opentype.js';

const LETTERS = 'ElisaGenesio0123456789';
const FONT = process.argv[2];
if (!FONT) {
  console.error('usage: node scripts/glyphs.mjs path/to/Mattone-Black.otf');
  process.exit(1);
}

const file = readFileSync(FONT);
const font = opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
const STEPS = 9; // straight pieces per curve
const round = (n) => Math.round(n * 10) / 10;

// Contours in font units, y up, each a flat list [x, y, x, y, ...].
function contours(char) {
  const path = font.charToGlyph(char).getPath(0, 0, font.unitsPerEm);
  const out = [];
  let line = [];
  let x = 0;
  let y = 0;
  const to = (nx, ny) => {
    x = nx;
    y = ny;
    line.push(round(nx), round(-ny));
  };
  for (const c of path.commands) {
    if (c.type === 'M') {
      if (line.length) out.push(line);
      line = [];
      to(c.x, c.y);
    } else if (c.type === 'L') to(c.x, c.y);
    else if (c.type === 'Q' || c.type === 'C') {
      const x0 = x;
      const y0 = y;
      for (let i = 1; i <= STEPS; i++) {
        const t = i / STEPS;
        const u = 1 - t;
        if (c.type === 'Q') to(u * u * x0 + 2 * u * t * c.x1 + t * t * c.x, u * u * y0 + 2 * u * t * c.y1 + t * t * c.y);
        else
          to(
            u ** 3 * x0 + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t ** 3 * c.x,
            u ** 3 * y0 + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t ** 3 * c.y,
          );
      }
    } else if (c.type === 'Z') {
      out.push(line);
      line = [];
    }
  }
  if (line.length) out.push(line);
  // Drop repeated points and the closing point.
  return out
    .map((l) => {
      const p = [];
      for (let i = 0; i < l.length; i += 2) {
        const n = p.length;
        if (n && Math.hypot(p[n - 2] - l[i], p[n - 1] - l[i + 1]) < 0.5) continue;
        p.push(l[i], l[i + 1]);
      }
      const n = p.length;
      if (Math.hypot(p[0] - p[n - 2], p[1] - p[n - 1]) < 0.5) p.length = n - 2;
      return p;
    })
    .filter((l) => l.length >= 6);
}

const glyphs = {};
for (const char of new Set(LETTERS)) glyphs[char] = { w: round(font.charToGlyph(char).advanceWidth), c: contours(char) };
const os2 = font.tables.os2;
const data = {
  em: font.unitsPerEm,
  cap: os2.sCapHeight,
  ascent: font.tables.hhea.ascender,
  descent: font.tables.hhea.descender,
  glyphs,
};
writeFileSync(new URL('../src/casa/glyphs.json', import.meta.url), JSON.stringify(data));
console.log(Object.keys(glyphs).length, 'letters, em', data.em, 'cap', data.cap, 'ascent', data.ascent, 'descent', data.descent);
