# Portfolio - Elisa (egenesi0)

Breve portfolio web personale per presentarmi al mondo.

<div align="center">
    <a href="https://egenesio.com" style="padding:8px 16px; background-color:#375c40; color:white; text-decoration:none; border-radius:4px;">
    Vai a vedere
    </a>
</div>

## Development

The site is static. [Astro](https://astro.build) builds the pages and [three.js](https://threejs.org) draws the house. It needs Node 22.23.4 or newer.

```bash
npm install
npm run dev      # http://localhost:4321
npm run check    # types
npm run build    # writes dist/
```

Text is in `src/text/` and `src/data/`, one version per language. The drawing is in `src/casa/`. When a pull request is merged into `main`, GitHub Actions builds the site and publishes it on GitHub Pages.

The typefaces are Mattone and Ronzino by [Collletttivo](https://www.collletttivo.it), under the SIL Open Font License. The licences are next to the files in `public/fonts/`.

[Claude](https://claude.ai), Anthropic's AI assistant, is used to assist in the development of this project.
