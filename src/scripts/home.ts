// The page around the drawing: what the windows say, the palette, the terminal, and opening the house.
// The home page has every window. A project page has only its own.
import type { Coat } from '../casa';
import { housePaint, type Swatch } from '../casa/swatches';

const root = document.documentElement;
const $ = <T extends Element>(q: string, from: ParentNode = document) => from.querySelector<T>(q);
const words = JSON.parse($('#words')!.textContent!) as Record<string, string>;
const fill = (key: string, values: Record<string, string | number>) => words[key].replace(/\{(\w+)\}/g, (_, k) => String(values[k]));
const still = matchMedia('(prefers-reduced-motion: reduce)');

function say(name: string, text: string) {
  const el = $(`[data-say="${name}"]`);
  if (el && el.textContent !== text) el.textContent = text;
}
const win = (id: string) => $<HTMLElement>(`[data-win="${id}"]`);
const told = <T>(el: Element | null, run: (d: T) => void) => el?.addEventListener('told', (e) => run((e as CustomEvent<T>).detail));

export function start() {
  told<{ b: number; p: number }>($('[data-part="roof"]'), (d) => say('tegola', fill('tegolaScore', d)));
  told<{ state: string; n: number }>(win('sudoku'), (d) => say('sudoku', fill(d.state === 'right' ? 'sudokuRight' : 'sudokuTwice', d)));
  told<{ state: string; round: number }>(win('color'), (d) => say('color', d.state === 'yes' ? fill('colorRound', { r: d.round }) : words.colorNo));
  told<{ at: Date }>(win('wayl'), (d) => say('wayl', fill('waylLog', { time: d.at.toLocaleTimeString(root.lang === 'it' ? 'it' : 'en-GB', { hour: '2-digit', minute: '2-digit' }) })));
  told<{ what: string; day: string }>(win('slate'), (d) => say('slate', fill('slateMoved', d)));
  win('slate')?.addEventListener('focusin', (e) => (e.target as Element).matches(':focus-visible') && say('slate', words.slateKeys));
  const player = $<HTMLButtonElement>('[data-play]');
  if (player) new MutationObserver(() => ($('span', player)!.textContent = player.dataset.on === undefined ? words.waylPlay : words.waylStop)).observe(player, { attributeFilter: ['data-on'] });
  if ($('[data-paint]')) awning();
  if ($('[data-screen]')) terminal();
  open();
}

async function open() {
  const canvas = $<HTMLCanvasElement>('.casa canvas')!;
  try {
    const [{ open }] = await Promise.all([import('../casa'), document.fonts.ready]);
    await open(canvas, $<HTMLElement>('[data-house]')!);
  } catch (e) {
    // No WebGL here. The page underneath is complete without it, minus the games.
    root.dataset.casa = 'off';
    console.info('The house stays flat:', e);
  }
}

function awning() {
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-chips] button')];
  const paint = $<HTMLButtonElement>('[data-paint]')!;
  let current: Swatch[] = [];
  let painted = false;
  told<{ palette: Swatch[] }>(win('palette'), (d) => {
    current = d.palette;
    chips.forEach((b, i) => {
      b.style.setProperty('--c', current[i].hex);
      b.textContent = current[i].hex;
    });
    if (painted) coat(true);
  });
  chips.forEach((b) =>
    b.addEventListener('click', async () => {
      const hex = b.textContent!;
      const copied = await navigator.clipboard?.writeText(hex).then(() => true, () => false);
      say('palette', fill(copied ? 'paletteCopied' : 'paletteRefused', { hex }));
    }),
  );
  const coat = (on: boolean) => {
    const { wall, sky, paints } = housePaint(current);
    for (const [name, v] of [['wall', wall], ['sky', sky]] as const) {
      root.style.setProperty(`--${name}-day`, on ? v.day : '');
      root.style.setProperty(`--${name}-night`, on ? v.night : '');
    }
    const detail: Coat = { sky: on ? sky : null, paints: on ? paints : Object.fromEntries(Object.keys(paints).map((name) => [name, null])) };
    dispatchEvent(new CustomEvent('casa:coat', { detail }));
  };
  paint.addEventListener('click', () => {
    painted = !painted;
    paint.textContent = painted ? words.paletteBack : words.paletteHouse;
    coat(painted);
  });
}

/** Commands and messages as hints prints them, with an invented music folder. */
const OUTPUT: Record<string, [string, string]> = {
  scan: ['hints scan ~/Music', 'Scanning /home/you/Music ...\n148 artists saved to profile.json (3 files skipped)\nLoaded 148 artists and 2310 tracks into /home/you/.local/share/hints/hints.db'],
  recs: ['hints recs --limit 4', "ID  ARTIST       SCORE  BECAUSE YOU HAVE\n--  -----------  -----  ----------------\n12  Nu Genea     0.91   Calibro 35\n7   Mina         0.84   Ornella Vanoni\n31  C'mon Tigre  0.77   Calibro 35\n18  Lucio Dalla  0.72   Paolo Conte"],
  playlist: ['hints export Discover', 'Wrote Discover.m3u (owned tracks: 42, not owned artists: 11)'],
};

function terminal() {
  const screen = $<HTMLElement>('[data-screen]')!;
  const box = screen.parentElement!;
  let finish = () => {};
  const type = async (id: string) => {
    finish(); // a command still being typed ends at once, so two never write into each other
    const [cmd, out] = OUTPUT[id];
    const line = document.createElement('span');
    let done = false;
    const end = (finish = () => {
      if (done) return;
      done = true;
      line.textContent = cmd;
      screen.append(`\n${out}\n$ `);
      box.scrollTop = box.scrollHeight;
    });
    screen.append(line);
    for (let i = 1; i <= cmd.length && !done && !still.matches; i++) {
      line.textContent = cmd.slice(0, i);
      box.scrollTop = box.scrollHeight;
      await new Promise((r) => setTimeout(r, 24));
    }
    if (!done && !still.matches) await new Promise((r) => setTimeout(r, 240));
    end();
  };
  document.querySelectorAll<HTMLButtonElement>('[data-cmd]').forEach((b) => b.addEventListener('click', () => type(b.dataset.cmd!)));
  screen.textContent = `$ ${OUTPUT.recs[0]}\n${OUTPUT.recs[1]}\n$ `;
}
