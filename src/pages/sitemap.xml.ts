// Every page, with its twin in the other language.
import { legal } from '../data/legal';
import { SITE, to } from '../data/links';
import { projects, type Lang } from '../data/projects';

const paths = [
  '/', '/projects/', '/about/', '/now/', '/uses/', '/cv/', '/privacy/',
  '/projects/sudoku/', '/projects/tegola/', '/apps/wayl/case',
  ...projects.filter((p) => p.path.startsWith('/')).map((p) => p.path),
  ...legal.map((l) => `/apps/${l.slug}/${l.kind}`),
];
const langs: Lang[] = ['en', 'it'];
const url = (path: string, lang: Lang) => `<url><loc>${SITE}${to(lang, path)}</loc>${langs.map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${SITE}${to(l, path)}"/>`).join('')}</url>`;

export const GET = () =>
  new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${paths.flatMap((p) => langs.map((l) => url(p, l))).join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
