// What every page does: day and night, language, the menu, and keyboard shortcuts.
const root = document.documentElement;
const $ = <T extends Element>(q: string) => document.querySelector<T>(q);
const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private window */ } };

const dark = matchMedia('(prefers-color-scheme: dark)');
const button = $<HTMLButtonElement>('[data-theme-switch]');

/** What the keyboard does happens at once, with no animation. */
function quick(run: () => void) {
  root.dataset.quick = '';
  run();
  requestAnimationFrame(() => requestAnimationFrame(() => delete root.dataset.quick));
}

let sunset = 0;
function paint(theme: 'light' | 'dark') {
  // With the house on the page the sun has to set first, and the browser's bar turns with the sky.
  const slow = root.dataset.casa === 'on' && root.dataset.quick === undefined && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  clearTimeout(sunset);
  root.dataset.theme = theme;
  button?.setAttribute('aria-label', (theme === 'dark' ? button.dataset.light : button.dataset.dark) ?? '');
  sunset = window.setTimeout(() => $('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#1b2a4e' : '#8fd19e'), slow ? 750 : 0);
}
paint(root.dataset.theme === 'dark' ? 'dark' : 'light');

function flip() {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  root.dataset.pref = theme;
  store('theme', theme);
  paint(theme);
}
// A click that comes from the keyboard has no detail.
button?.addEventListener('click', (e) => (e.detail ? flip() : quick(flip)));
document.addEventListener('click', (e) => !e.detail && (e.target as Element).closest('a[href*="#"], [popovertarget]') && quick(() => {}), true);
dark.addEventListener('change', (e) => root.dataset.pref === 'system' && paint(e.matches ? 'dark' : 'light'));

/** Looks again at what was chosen, because it may have changed on another page. */
function recall() {
  let p: string | null = null;
  try { p = localStorage.getItem('theme'); } catch { return; }
  const pref = p === 'light' || p === 'dark' ? p : 'system';
  const theme = pref === 'system' ? (dark.matches ? 'dark' : 'light') : pref;
  root.dataset.pref = pref;
  if (theme !== root.dataset.theme) quick(() => paint(theme));
}
addEventListener('pageshow', (e) => e.persisted && recall()); // the Back button shows a page as it was left
addEventListener('storage', (e) => e.key === 'theme' && recall()); // and another tab may be open

const tongue = $<HTMLAnchorElement>('[data-lang]');
tongue?.addEventListener('click', () => store('lang', tongue.dataset.lang!));

const menu = $<HTMLElement>('#menu');
const shut = () => menu?.matches(':popover-open') && menu.hidePopover();
menu?.addEventListener('click', (e) => (e.target as Element).closest('a') && shut());
matchMedia('(max-width: 820px)').addEventListener('change', shut); // turned sideways, the bar has room for all of it

// Pictures that scroll sideways on a phone can be reached and moved with a keyboard too.
const wide = new ResizeObserver((all) => all.forEach(({ target: t }) => (t.scrollWidth > t.clientWidth ? t.setAttribute('tabindex', '0') : t.removeAttribute('tabindex'))));
document.querySelectorAll('.shots').forEach((el) => wide.observe(el));

// --- keys ---------------------------------------------------------------------------------------
// g then h, p, a, n or c goes somewhere. j and k walk the projects. t is day or night, l the language, ? this list.
const keys = $<HTMLDialogElement>('#keys');
document.querySelectorAll('[data-keys]').forEach((b) => b.addEventListener('click', () => keys?.showModal()));
keys?.addEventListener('click', (e) => (e.target === keys || (e.target as Element).closest('a')) && keys.close());

let waiting = 0;
document.addEventListener('keydown', (e) => {
  const at = e.target as HTMLElement;
  if (e.metaKey || e.ctrlKey || e.altKey || at.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at.tagName)) return;
  if (waiting) {
    clearTimeout(waiting);
    waiting = 0;
    const link = $<HTMLAnchorElement>(`[data-go="${CSS.escape(e.key)}"]`);
    if (link) {
      e.preventDefault();
      link.click();
    }
    return;
  }
  const act = {
    g: () => (waiting = window.setTimeout(() => (waiting = 0), 1000)),
    t: () => quick(flip),
    l: () => tongue?.click(),
    '?': () => (keys?.open ? keys.close() : keys?.showModal()),
    j: () => walk(1),
    k: () => walk(-1),
  }[e.key];
  if (!act) return;
  e.preventDefault();
  act();
});
function walk(way: 1 | -1) {
  const rows = [...document.querySelectorAll<HTMLElement>('[data-row]')];
  if (!rows.length) return;
  const at = rows.indexOf(document.activeElement as HTMLElement);
  const below = rows.findIndex((r) => r.getBoundingClientRect().top > innerHeight / 3);
  const near = below < 0 ? rows.length : below; // with nothing chosen yet, it starts from what is on the screen
  const next = at < 0 ? near + Math.min(way, 0) : at + way;
  quick(() => rows[Math.min(rows.length - 1, Math.max(0, next))].focus());
}
