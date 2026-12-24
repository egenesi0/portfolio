// Privacy notices, terms and support pages of the apps. The words are in src/text/legal, one file per app.
import { local } from './text';
import { project, type Lang } from './projects';

export type Kind = 'privacy' | 'terms' | 'support';
type Doc = { description: string; updated: string; intro: string[]; sections: { title: string; blocks: (string | string[])[] }[] };
type File = Partial<Record<Kind, Record<Lang, Doc>>> & { app?: { slug: string; name: string } };

const files = import.meta.glob<File>('../text/legal/*.json', { import: 'default', eager: true });

const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
/** **bold**, [label](address) and `code`. Everything else is plain text. */
const inline = (s: string) =>
  escape(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(((?:\/|https:\/\/|mailto:)[^)]+)\)/g, '<a href="$2">$1</a>');

const render = (lang: Lang, d: Doc) =>
  local(
    lang,
    d.intro.map((p) => `<p>${inline(p)}</p>`).join('') +
      d.sections
        .map((s) => `<section><h2>${escape(s.title)}</h2>${s.blocks.map((b) => (Array.isArray(b) ? `<ul>${b.map((i) => `<li>${inline(i)}</li>`).join('')}</ul>` : `<p>${inline(b)}</p>`)).join('')}</section>`)
        .join(''),
  );

/** Every legal page there is: which app, which kind. */
export const legal = Object.entries(files).flatMap(([path, file]) => {
  const slug = path.match(/([\w-]+)\.json$/)![1];
  return (['privacy', 'terms', 'support'] as const).filter((k) => file[k]).map((kind) => ({ slug, kind, name: file.app?.name ?? project(slug).name }));
});

export function legalText(lang: Lang, slug: string, kind: Kind) {
  const doc = files[`../text/legal/${slug}.json`][kind]![lang];
  return { desc: doc.description, updated: doc.updated, body: render(lang, doc) };
}
