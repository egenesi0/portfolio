// Long texts live in src/text, one plain file per page and language, with a short head of `key: value` lines.
import { to } from './links';
import type { Lang } from './projects';

export type Text = { title: string; lede: string; note?: string; desc: string; links: [string, string][]; more?: string; contact?: string; body: string };

const files = import.meta.glob<string>('../text/*/*.html', { query: '?raw', import: 'default', eager: true });

/** Links inside a text point at the English pages. In Italian they go to the Italian ones. */
export const local = (lang: Lang, html: string) =>
  lang === 'en' ? html : html.replace(/href="(\/(?!it\/|cv\/it\/|cv\/.*\.pdf|assets\/)[^"]*)"/g, (_, path) => `href="${to(lang, path)}"`);

export function text(lang: Lang, name: string): Text {
  const raw = files[`../text/${lang}/${name}.html`];
  if (!raw) throw new Error(`No text for ${lang}/${name}`);
  const [, head, body] = raw.split(/^---$/m);
  const h = Object.fromEntries(head.trim().split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  const links = (h.links ?? '').split(' | ').filter(Boolean).map((l) => l.split(' > ') as [string, string]);
  return { title: h.title, lede: h.lede, note: h.note, desc: h.desc, links, more: h.more && local(lang, h.more), contact: h.contact, body: local(lang, body.trim()) };
}
