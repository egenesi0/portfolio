// Addresses that used to work and still have to. GitHub Pages has no redirects, so each one is a tiny page that moves on.
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';

const apps = ['sudoku', 'tegola', 'hints', 'wayl', 'slate', 'palette', 'color'];
const old = {
  'about.html': '/about/',
  'apps.html': '/projects/',
  'contacts/index.html': '/#contact',
  'en/index.html': '/',
  'en/privacy/index.html': '/privacy/',
  'it/cv/index.html': '/cv/it/',
  'projects/wayl/index.html': '/apps/wayl/case',
  'it/projects/wayl/index.html': '/it/apps/wayl/case',
  ...Object.fromEntries(apps.flatMap((a) => ['', 'it/'].map((l) => [`${l}apps/${a}/index.html`, `/${l}apps/${a}`]))),
};

const page = (from, to) => `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Elisa Genesio</title>
<link rel="canonical" href="https://egenesio.com${to}">
${from.startsWith('en/') ? '' : '<meta name="referrer" content="no-referrer">\n'}<meta http-equiv="refresh" content="0;url=${to}">
<script>${from.startsWith('en/') ? "try{localStorage.setItem('lang','en')}catch(e){}" : ''}location.replace(${JSON.stringify(to)})</script>
<p>This page is now at <a href="${to}">${to}</a>.</p>
</html>
`;

export const oldAddresses = () => ({
  name: 'old-addresses',
  hooks: {
    'astro:build:done': async ({ dir, logger }) => {
      for (const [from, to] of Object.entries(old)) {
        const file = new URL(from, dir);
        await mkdir(dirname(file.pathname), { recursive: true });
        await writeFile(file, page(from, to), { flag: 'wx' }); // never over a real page
      }
      logger.info(`${Object.keys(old).length} old addresses still work`);
    },
  },
});

/** The notes beside the pictures say where each one comes from. They belong to the repository, not to the site. */
export const pictureNotes = () => ({
  name: 'picture-notes',
  hooks: {
    'astro:build:done': async ({ dir }) => {
      for (const f of await readdir(dir, { recursive: true })) if (f.endsWith('.webp.json')) await rm(new URL(f, dir));
    },
  },
});
