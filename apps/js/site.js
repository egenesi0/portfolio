// Shared behaviour: language, theme, the home list, the app pages, and the letter transitions.
(function () {
  // Interface strings. Every key must exist in both languages.
  const STRINGS = {
    en: {
      navApps: "Apps",
      navAbout: "About",
      navContacts: "Contacts",
      navHome: "Home",
      navProjects: "Projects",
      navNow: "Now",
      crateLabel: "Project sleeves", crateCue: "swipe to see all eight",
      aboutTitle: "About",
      stackTitle: "Stack",
      contactEmail: "Email",
      heroTag: "developer · italy · 2026",
      heroDesc: "I build web apps, tools and small games in Milan.",
      aboutP1: "I go deep into rabbit holes. I build things to learn, and I learn by breaking them first.",
      aboutP2: "I like Python and the web, and anything that makes a computer do something odd. I also write poems in the terminal, which is where poesie comes from.",
      contactsHeading: "Contact",
      contactsSub: "Write to me in Italian or English.",
      contactGithub: "GitHub",
      contactLinkedin: "LinkedIn",
      contactInstagram: "Instagram",
      contactKofi: "Ko-fi",
      footerCredit: "Elisa Genesio · egenesio.com",
      footerCopyright: "© 2026 · all rights reserved",
      appsTitle: 'Apps and projects',
      bio: "Eight things I made. Most run in the browser, some are on Android too, and two are for people who own their music.",
      extEgenesio: 'egenesio.com',
      extKofi: 'Ko-fi',
      donate: 'Donate on Ko-fi ↗',
      donateShort: 'Donate ↗',
      themeToLight: 'Light',
      themeToDark: 'Dark',
      langLabel: 'Language',
      themeLabel: 'Switch theme',
      linkWeb: "Open the web app",
      linkSource: 'Code',
      linkApk: 'Download APK',
      linkSite: 'Site',
      linkSetup: 'Setup',
      linkCase: 'Case study',
      metaSlate: 'Time-block planner · Web and Android',
      metaSudoku: 'Logic grid · Web and Android',
      metaColor: "Colour game · Web and Android",
      metaPalette: "Palette generator · Web and Android",
      metaWayl: "Music log · Self-hosted",
      metaTegola: "Isometric game · Windows, Linux, macOS",
      linkItch: 'Play on itch.io',
      metaHints: 'Command-line tool · Open source',
      back: '← All apps',
      privacyLink: 'Privacy',
      termsLink: 'Terms',
      privacyTitle: 'Privacy policy',
      termsTitle: 'Terms of service',
      supportTitle: 'Support',
      features: 'What it does',
      androidNote: 'Android: you may need to allow installs from this source the first time.',
      checking: 'Checking latest release',
      releasePage: 'release page',
      githubLatest: 'Latest release on GitHub',
      stage_seedling: 'seedling',
      stage_budding: 'budding',
      stage_evergreen: 'evergreen',
      cvLink: 'CV and downloads →',
      lblContext: "context",
      lblChoice: "choice",
      lblTradeoff: "trade-off",
      allProjects: "← All projects",
      theme_light: "light",
      theme_dark: "dark",
      theme_system: "system",
      kbdOpen: "? keys",
      kbdTitle: "Keys",
      kbdThen: "then",
      kbdGo: "go to home, projects, about, now, contacts",
      kbdMove: "move down or up the project list",
      kbdEnter: "open the focused project",
      kbdLang: "switch language",
      kbdTheme: "switch theme",
      kbdHelp: "show or hide this list",
      kbdEsc: "close",
      notFoundTitle: "Nothing here",
      notFoundText: "This page moved or never existed. The projects are all in one place."
    },
    it: {
      navApps: "App",
      navAbout: "Chi sono",
      navContacts: "Contatti",
      navHome: "Home",
      navProjects: "Progetti",
      navNow: "Now",
      crateLabel: "Copertine dei progetti", crateCue: "scorri per vederle tutte e otto",
      aboutTitle: "Chi sono",
      stackTitle: "Stack",
      contactEmail: "Email",
      heroTag: "sviluppatrice · italia · 2026",
      heroDesc: "Costruisco app web, strumenti e piccoli giochi a Milano.",
      aboutP1: "Quando una cosa mi incuriosisce, ci finisco dentro fino in fondo. Costruisco per imparare, e imparo rompendo le cose.",
      aboutP2: "Mi piacciono Python, il web e tutto quello che fa fare a un computer qualcosa di strano. Scrivo anche poesie nel terminale, ed è da lì che viene poesie.",
      contactsHeading: "Contatti",
      contactsSub: "Scrivimi in italiano o in inglese.",
      contactGithub: "GitHub",
      contactLinkedin: "LinkedIn",
      contactInstagram: "Instagram",
      contactKofi: "Ko-fi",
      footerCredit: "Elisa Genesio · egenesio.com",
      footerCopyright: "© 2026 · tutti i diritti riservati",
      appsTitle: 'App e progetti',
      bio: "Otto cose che ho fatto. Quasi tutte girano nel browser, alcune anche su Android, e due sono per chi possiede la propria musica.",
      extEgenesio: 'egenesio.com',
      extKofi: 'Ko-fi',
      donate: 'Dona su Ko-fi ↗',
      donateShort: 'Dona ↗',
      themeToLight: 'Chiaro',
      themeToDark: 'Scuro',
      langLabel: 'Lingua',
      themeLabel: 'Cambia tema',
      linkWeb: "Apri la web app",
      linkSource: 'Codice',
      linkApk: 'Scarica APK',
      linkSite: 'Sito',
      linkSetup: 'Configurazione',
      linkCase: 'Caso studio',
      metaSlate: 'Pianificatore a blocchi orari · Web e Android',
      metaSudoku: 'Griglia logica · Web e Android',
      metaColor: "Gioco di colori · Web e Android",
      metaPalette: "Generatore di palette · Web e Android",
      metaWayl: "Diario musicale · Self-hosted",
      metaTegola: "Gioco isometrico · Windows, Linux, macOS",
      linkItch: 'Gioca su itch.io',
      metaHints: 'Strumento da riga di comando · Open source',
      back: '← Tutte le app',
      privacyLink: 'Privacy',
      termsLink: 'Termini',
      privacyTitle: 'Informativa privacy',
      termsTitle: 'Termini di servizio',
      supportTitle: 'Assistenza',
      features: 'Cosa fa',
      androidNote: "Android: potrebbe essere necessario consentire l'installazione da questa fonte la prima volta.",
      checking: "Controllo l'ultima versione",
      releasePage: 'pagina della release',
      githubLatest: 'Ultima release su GitHub',
      stage_seedling: 'seme',
      stage_budding: 'in crescita',
      stage_evergreen: 'maturo',
      cvLink: 'CV e download →',
      lblContext: "contesto",
      lblChoice: "scelta",
      lblTradeoff: "compromesso",
      allProjects: "← Tutti i progetti",
      theme_light: "chiaro",
      theme_dark: "scuro",
      theme_system: "sistema",
      kbdOpen: "? tasti",
      kbdTitle: "Tasti",
      kbdThen: "poi",
      kbdGo: "vai a home, progetti, chi sono, now, contatti",
      kbdMove: "scorri la lista dei progetti",
      kbdEnter: "apri il progetto selezionato",
      kbdLang: "cambia lingua",
      kbdTheme: "cambia tema",
      kbdHelp: "mostra o nascondi questa lista",
      kbdEsc: "chiudi",
      notFoundTitle: "Qui non c'è niente",
      notFoundText: "Questa pagina si è spostata o non è mai esistita. I progetti sono tutti in un posto solo."
    }
  };

  const LETTER_NAMES = 12; // matches the stagger rules in css/site.css
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function safeGet(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function safeSet(key, value) { try { localStorage.setItem(key, value); } catch (_) { /* storage blocked */ } }
  function sessionGet(key) { try { return sessionStorage.getItem(key); } catch (_) { return null; } }
  function sessionSet(key, value) { try { sessionStorage.setItem(key, value); } catch (_) { /* ignore */ } }
  function sessionDel(key) { try { sessionStorage.removeItem(key); } catch (_) { /* ignore */ } }
  function $(id) { return document.getElementById(id); }
  const LANGS = ['en', 'it'];
  // /en/ and /it/ are the language-specific home pages; the path wins over stored or browser language.
  function pathLang() { const m = location.pathname.match(/^\/(en|it)(\/|$)/); return m ? m[1] : null; }
  function chooseLang(code) {
    const onHome = document.body.dataset.page === 'home';
    const here = pathLang();
    if (onHome && here !== code && (here || location.pathname === '/')) {
      safeSet('lang', code);
      location.href = '/' + code + '/';
      return;
    }
    setLang(code);
  }
  function currentLang() { return LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : 'en'; }
  function allowedLangs() {
    const list = (document.body.dataset.langs || LANGS.join(',')).split(',').filter(l => LANGS.includes(l));
    return list.length ? list : ['en'];
  }
  function findApp(slug) { return (window.APPS || []).find(a => a.slug === slug); }

  // ---------- Language ----------
  function setLang(lang) {
    const t = STRINGS[lang] || STRINGS.en;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const value = t[el.dataset.i18n];
      if (value !== undefined) el.textContent = value;
    });
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
      const value = t[el.dataset.i18nHtml];
      if (value !== undefined) el.innerHTML = value;
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
      el.setAttribute('aria-label', t[el.dataset.i18nAria]);
    });
    const themeBtn = $('theme');
    if (themeBtn) themeBtn.setAttribute('aria-label', t.themeLabel);
    paintTheme();
    paintHomeTaglines(lang);
    paintLangButtons(lang);
    applyCopy(lang);
    renderApp(lang);
    renderLegal(lang);
    safeSet('lang', lang);
  }

  // ---------- Theme ----------
  // Theme: light, dark, or system (follows the device). The stored value is the choice.
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
  const NEXT_THEME = { light: 'dark', dark: 'system', system: 'light' };
  function currentPref() { return document.documentElement.dataset.pref || 'system'; }
  function resolveTheme(pref) { return pref === 'system' ? (systemDark.matches ? 'dark' : 'light') : pref; }
  function applyTheme(pref) {
    document.documentElement.dataset.pref = pref;
    document.documentElement.dataset.theme = resolveTheme(pref);
    safeSet('theme', pref);
    paintTheme();
  }
  systemDark.addEventListener('change', () => {
    if (currentPref() === 'system') document.documentElement.dataset.theme = resolveTheme('system');
  });

  function paintTheme() {
    const btn = $('theme');
    if (!btn) return;
    const t = STRINGS[currentLang()];
    btn.setAttribute('aria-label', t.themeLabel);
    const val = btn.querySelector('.statusline__val');
    if (val) val.textContent = t['theme_' + currentPref()];
  }

  // Circle reveal from the click point. Falls back to an instant switch.
  // The theme the last press asked for. A quick second press builds on it, not on the old value.
  let requestedPref = null;
  function switchTheme(event) {
    const next = NEXT_THEME[requestedPref || currentPref()];
    requestedPref = next;
    if (!document.startViewTransition || reducedMotion.matches) {
      applyTheme(next);
      return;
    }
    const x = event.clientX;
    const y = event.clientY;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const transition = document.startViewTransition(() => applyTheme(next));
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: ['circle(0px at ' + x + 'px ' + y + 'px)', 'circle(' + radius + 'px at ' + x + 'px ' + y + 'px)'] },
        { duration: 650, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
      );
    }).catch(() => { /* a quicker second press replaced this transition */ });
  }

  // ---------- Letters: each letter of a name can travel between the list and a page title ----------
  function splitLetters(el, text) {
    el.textContent = '';
    el.setAttribute('aria-label', text);
    [...text].forEach(ch => {
      const s = document.createElement('span');
      s.className = 'l';
      s.setAttribute('aria-hidden', 'true');
      s.textContent = ch;
      el.appendChild(s);
    });
  }

  // Only one name carries transition names at a time, so the names never clash.
  function nameLetters(el) {
    document.querySelectorAll('.l').forEach(s => { s.style.viewTransitionName = ''; });
    [...el.querySelectorAll('.l')].slice(0, LETTER_NAMES).forEach((s, i) => {
      s.style.viewTransitionName = 'vt-l' + i;
    });
  }

  // ---------- Home list ----------
  const prefetched = new Set();
  function prefetchPage(path) {
    if (prefetched.has(path)) return;
    prefetched.add(path);
    const link = document.createElement('link');
    link.rel = 'prefetch';
    link.as = 'document';
    link.href = path;
    document.head.appendChild(link);
  }

  function buildHomeList() {
    const list = $('app-list');
    if (!list) return;
    (window.APPS || []).forEach((app, i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'app-row';
      a.href = app.path;
      a.dataset.slug = app.slug;
      a.setAttribute('aria-label', app.name);

      const thumb = document.createElement('img');
      thumb.className = 'row-thumb';
      thumb.src = '/assets/sleeves/' + app.slug + '-200.webp';
      thumb.alt = '';
      thumb.width = thumb.height = 200;
      thumb.loading = 'lazy';

      const mid = document.createElement('span');
      mid.className = 'row-mid';
      const title = document.createElement('span');
      title.className = 'row-title';
      splitLetters(title, app.name);
      const tag = document.createElement('span');
      tag.className = 'row-tag';
      tag.dataset.tagFor = app.slug;
      mid.append(title, tag);

      const stage = document.createElement('span');
      stage.className = 'stage stage-' + app.stage;
      stage.dataset.stageFor = app.slug;

      a.append(thumb, mid, stage);
      a.addEventListener('click', () => nameLetters(title));
      // Start loading the app page as soon as the reader points at it.
      const warm = () => { if (app.path.startsWith('/')) prefetchPage(app.path); };
      a.addEventListener('pointerenter', warm);
      a.addEventListener('touchstart', warm, { passive: true });
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  // ---------- Crate: the sleeves on the first screen ----------
  // The order is chosen by colour, so neighbours stand apart. The list below keeps its own order.
  const CRATE = ['sudoku', 'palette', 'tegola', 'slate', 'color', 'hints', 'poesie', 'wayl'];
  function buildCrate() {
    const crate = $('crate');
    if (!crate) return;
    CRATE.map(findApp).filter(Boolean).forEach((app, i) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = app.path;
      a.setAttribute('aria-label', app.name);
      const img = document.createElement('img');
      img.src = '/assets/sleeves/' + app.slug + '.webp';
      img.alt = '';
      img.width = img.height = 800;
      img.draggable = false;
      img.style.setProperty('--i', i);
      a.appendChild(img);
      // The sleeve you pick is the one that travels to the next page.
      a.addEventListener('click', () => {
        crate.querySelectorAll('img').forEach(x => { x.style.viewTransitionName = ''; });
        img.style.viewTransitionName = 'sleeve';
      });
      const warm = () => { if (app.path.startsWith('/')) prefetchPage(app.path); };
      a.addEventListener('pointerenter', warm);
      a.addEventListener('touchstart', warm, { passive: true });
      li.appendChild(a);
      crate.appendChild(li);
    });
    // On phones a line above the crate says it scrolls. It goes away once you have swiped.
    const cue = $('crate-cue');
    if (cue) crate.addEventListener('scroll', () => {
      if (crate.scrollLeft > 24) cue.classList.add('is-done');
    }, { passive: true });
    // They drop into the crate once per session, together with the name being typed.
    if (!reducedMotion.matches && !sessionGet('name-typed')) crate.classList.add('is-arriving');
  }

  // ---------- Projects: the big sleeve follows the track under the pointer or the focus ----------
  function bindAlbum() {
    const art = $('album-art');
    if (!art) return;
    const img = art.querySelector('img');
    const show = slug => {
      if (art.dataset.disc === slug) return;
      art.dataset.disc = slug;
      img.src = '/assets/sleeves/' + slug + '.webp';
    };
    document.querySelectorAll('.track[data-slug]').forEach(track => {
      const slug = track.dataset.slug;
      new Image().src = '/assets/sleeves/' + slug + '.webp';
      track.addEventListener('pointerenter', () => show(slug));
      track.addEventListener('focus', () => show(slug));
    });
  }

  function paintHomeTaglines(lang) {
    document.querySelectorAll('[data-tag-for]').forEach(el => {
      const app = findApp(el.dataset.tagFor);
      if (app) el.textContent = app.tagline[lang];
    });
    const t = STRINGS[lang] || STRINGS.en;
    document.querySelectorAll('[data-stage-for]').forEach(el => {
      const app = findApp(el.dataset.stageFor);
      if (app) el.textContent = t['stage_' + app.stage];
    });
  }

  // Coming back from an app page: its letters travel back to that row.
  function consumeBackArrival() {
    const slug = sessionGet('vt-back');
    if (!slug) return;
    sessionDel('vt-back');
    const title = document.querySelector('.app-row[data-slug="' + slug + '"] .row-title');
    if (title) nameLetters(title);
  }

  // ---------- App pages ----------
  function formatSize(bytes) {
    return bytes ? (bytes / (1024 * 1024)).toFixed(1) + ' MB' : '';
  }

  function renderApp(lang) {
    const app = findApp(document.body.dataset.app);
    if (!app || !$('app-name')) return;
    const title = $('app-name');
    document.title = 'eg | apps | ' + app.name.toLowerCase();
    splitLetters(title, app.name);
    nameLetters(title);
    $('app-tagline').textContent = app.tagline[lang];
    $('dl-web').href = app.web;
    const source = $('dl-source');
    if (source) source.href = 'https://github.com/' + (app.source || app.repo);

    const section = $('features-section');
    const list = $('features');
    if (section && list) {
      const items = app.features ? app.features[lang] : null;
      section.hidden = !items;
      list.innerHTML = '';
      (items || []).forEach(f => {
        const li = document.createElement('li');
        const h = document.createElement('h3');
        const p = document.createElement('p');
        h.textContent = f.t;
        p.textContent = f.d;
        li.append(h, p);
        list.appendChild(li);
      });
    }
    paintAppDownload(app, lang);
  }

  // Finds the newest .apk on the latest GitHub release. Cached for 10 minutes.
  let apkState = null;
  async function resolveApk(app) {
    const cacheKey = 'apk:' + app.repo;
    try {
      const cached = JSON.parse(sessionStorage.getItem(cacheKey) || 'null');
      if (cached && Date.now() - cached.at < 10 * 60 * 1000) return cached.data;
    } catch (_) { /* storage unavailable */ }

    const res = await fetch('https://api.github.com/repos/' + app.repo + '/releases/latest', {
      headers: { Accept: 'application/vnd.github+json' }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const rel = await res.json();
    const apks = (rel.assets || []).filter(a => /\.apk$/i.test(a.name) && !/^dev-/i.test(a.name));
    // Prefer a versioned file (e.g. app-1.2.apk) over a generic one.
    apks.sort((a, b) => Number(/\d+\.\d+/.test(b.name)) - Number(/\d+\.\d+/.test(a.name)));
    const data = {
      version: rel.tag_name,
      url: apks[0] ? apks[0].browser_download_url : null,
      size: apks[0] ? apks[0].size : 0
    };
    try { sessionStorage.setItem(cacheKey, JSON.stringify({ at: Date.now(), data })); } catch (_) { /* ignore */ }
    return data;
  }

  function paintAppDownload(app, lang) {
    const btn = $('dl-apk');
    const meta = $('dl-meta');
    if (!btn || !meta) return;
    const t = STRINGS[lang];
    btn.href = 'https://github.com/' + app.repo + '/releases/latest';
    btn.removeAttribute('download');
    if (!apkState || apkState.status === 'loading') {
      meta.textContent = t.checking;
    } else if (apkState.status === 'failed') {
      meta.textContent = t.githubLatest;
    } else {
      const d = apkState.data;
      if (d.url) {
        btn.href = d.url;
        btn.setAttribute('download', '');
        meta.textContent = d.version + ' · ' + formatSize(d.size);
      } else {
        meta.textContent = d.version + ' · ' + t.releasePage;
      }
    }
  }

  function loadAppApk() {
    // A prerendered page waits until the reader opens it before it calls GitHub.
    if (document.prerendering) {
      document.addEventListener('prerenderingchange', loadAppApk, { once: true });
      return;
    }
    const app = findApp(document.body.dataset.app);
    if (!app || app.apk === false || !$('dl-apk')) return;
    apkState = { status: 'loading' };
    paintAppDownload(app, currentLang());
    resolveApk(app).then(data => {
      apkState = { status: 'ready', data };
      paintAppDownload(app, currentLang());
    }).catch(() => {
      apkState = { status: 'failed' };
      paintAppDownload(app, currentLang());
    });
  }

  // ---------- Legal pages (privacy and terms) ----------
  function el(tag, cls) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    return node;
  }

  // Turns **bold** and [label](url) into nodes. Text is never parsed as HTML.
  function inline(text) {
    return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/).filter(Boolean).map(part => {
      if (part.startsWith('**')) {
        const strong = el('strong');
        strong.textContent = part.slice(2, -2);
        return strong;
      }
      const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link && /^(\/|https:\/\/|mailto:)/.test(link[2])) {
        const a = el('a');
        a.textContent = link[1];
        a.href = link[2];
        if (link[2].startsWith('https://')) { a.target = '_blank'; a.rel = 'noopener'; }
        return a;
      }
      return document.createTextNode(part);
    });
  }

  function para(text) {
    const p = el('p');
    p.append(...inline(text));
    return p;
  }

  function renderLegal(lang) {
    const kind = document.body.dataset.legal;
    // An app without a page of its own (hints for iPhone) is named in its legal file.
    const app = findApp(document.body.dataset.app) || (window.LEGAL_DOC && window.LEGAL_DOC.app);
    const docs = window.LEGAL_DOC && window.LEGAL_DOC[kind];
    const doc = docs && (docs[lang] || docs.it);
    if (!kind || !app || !doc || !$('legal-body')) return;
    const t = STRINGS[lang] || STRINGS.en;
    const heading = t[kind + 'Title'];
    document.title = 'eg | apps | ' + app.name.toLowerCase() + ' | ' + kind;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.content = doc.description;
    $('legal-title').textContent = heading;
    $('legal-updated').textContent = doc.updated;

    const body = $('legal-body');
    body.innerHTML = '';
    doc.intro.forEach(text => body.appendChild(para(text)));
    doc.sections.forEach(section => {
      const block = el('section', 'legal-section');
      const h = el('h2');
      h.textContent = section.title;
      block.appendChild(h);
      section.blocks.forEach(item => {
        if (Array.isArray(item)) {
          const list = el('ul');
          item.forEach(entry => {
            const li = el('li');
            li.append(...inline(entry));
            list.appendChild(li);
          });
          block.appendChild(list);
        } else {
          block.appendChild(para(item));
        }
      });
      body.appendChild(block);
    });
  }

  // ---------- Long copy for pages that keep their text in lang/<code>.json (the case study) ----------
  const copyCache = {};
  function applyCopy(lang) {
    if (!document.body.dataset.copy) return;
    const loaded = copyCache[lang]
      ? Promise.resolve(copyCache[lang])
      : fetch('/lang/' + lang + '.json').then(r => (r.ok ? r.json() : null)).then(j => (copyCache[lang] = j));
    loaded.then(copy => {
      if (!copy || document.documentElement.lang !== lang) return;
      document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const value = copy[el.dataset.i18nHtml];
        if (value !== undefined) el.innerHTML = value;
      });
    }).catch(() => { /* keep the English text */ });
  }

  // ---------- Name: types out once per session, like a poem being written ----------
  // Reduced motion and a repeat visit in the same session show the name at once.
  function typeName() {
    const h = $('hero-name');
    if (!h || reducedMotion.matches || sessionGet('name-typed')) return;
    sessionSet('name-typed', '1');
    const nodes = [];
    const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) nodes.push(walker.currentNode);
    const full = nodes.map(n => n.textContent);
    const total = full.reduce((a, t) => a + t.length, 0);
    nodes.forEach(n => { n.textContent = ''; });
    h.classList.add('is-typing');
    let shown = 0;
    const timer = setInterval(() => {
      shown++;
      let left = shown;
      nodes.forEach((n, k) => {
        const take = Math.min(left, full[k].length);
        n.textContent = full[k].slice(0, take);
        left -= take;
      });
      if (shown >= total) {
        clearInterval(timer);
        h.classList.remove('is-typing');
      }
    }, 70);
  }

  // ---------- Start ----------
  // Phones: the mode button opens a sheet with the pages. The links are copies of the bar's links,
  // built before setLang runs, so they translate with the rest of the page.
  function buildStatusSheet() {
    const nav = document.querySelector('.statusline__nav');
    const menu = document.querySelector('.statusline__menu');
    if (!nav || !menu) return;
    const sheet = document.createElement('div');
    sheet.className = 'status-sheet';
    sheet.id = 'status-sheet';
    const list = document.createElement('ul');
    list.className = 'status-sheet__list';
    nav.querySelectorAll('a').forEach(a => {
      const copy = a.cloneNode(true);
      copy.className = 'status-sheet__link';
      copy.removeAttribute('data-key');
      const li = document.createElement('li');
      li.appendChild(copy);
      list.appendChild(li);
    });
    sheet.appendChild(list);
    document.body.appendChild(sheet);
    const setOpen = open => {
      sheet.classList.toggle('is-open', open);
      document.querySelector('.statusline')?.classList.toggle('is-sheet-open', open);
      menu.setAttribute('aria-expanded', String(open));
    };
    menu.addEventListener('click', e => { e.stopPropagation(); setOpen(!sheet.classList.contains('is-open')); });
    document.addEventListener('click', e => { if (!sheet.contains(e.target)) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(false); });
  }

  // The language switch lives in the status line: one button per allowed language.
  function buildLangButtons(allowed) {
    document.querySelectorAll('.statusline__lang').forEach(group => {
      group.innerHTML = '';
      allowed.forEach((code, i) => {
        if (i > 0) {
          const sep = document.createElement('span');
          sep.className = 'statusline__sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '/';
          group.appendChild(sep);
        }
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'statusline__btn';
        b.dataset.lang = code;
        b.textContent = code;
        b.addEventListener('click', () => chooseLang(code));
        group.appendChild(b);
      });
    });
  }
  function paintLangButtons(lang) {
    const current = document.querySelector('.statusline__nav [aria-current="page"]');
    const here = document.querySelector('.statusline__current');
    if (here) here.textContent = current ? current.textContent.trim() : '';
    document.querySelectorAll('.statusline__lang [data-lang]').forEach(b => {
      b.setAttribute('aria-pressed', String(b.dataset.lang === lang));
    });
  }

  // Other browsers: fetch the pages in the background so a click finds them ready.
  const SITE_PAGES = ["/", "/apps/wayl/case", "/apps/sudoku", "/apps/sudoku/privacy", "/apps/sudoku/terms", "/apps/color", "/apps/color/privacy", "/apps/color/terms", "/apps/palette", "/apps/palette/privacy", "/apps/palette/terms", "/apps/slate", "/apps/slate/privacy", "/apps/slate/terms", "/apps/hints", "/apps/hints/privacy", "/apps/hints/terms", "/apps/wayl", "/apps/wayl/privacy", "/apps/wayl/terms"];
  function prefetchSite() {
    SITE_PAGES.forEach(path => {
      if (path !== location.pathname) prefetchPage(path);
    });
  }

  function init() {
    const storedTheme = safeGet('theme');
    applyTheme(['light', 'dark', 'system'].includes(storedTheme) ? storedTheme : 'system');
    buildHomeList();
    buildCrate();
    bindAlbum();

    const allowed = allowedLangs();
    const storedLang = safeGet('lang');
    const browser = (navigator.language || '').split('-')[0];
    const pick = [pathLang(), storedLang, document.body.dataset.defaultLang, browser].find(l => allowed.includes(l));
    buildLangButtons(allowed);
    buildStatusSheet();
    setLang(pick || allowed[0]);
    prefetchSite();
    if (document.body.dataset.page === 'home') typeName();

    $('theme').addEventListener('click', switchTheme);

    if (document.body.dataset.page === 'home') {
      consumeBackArrival();
    } else {
      const back = $('back-link');
      if (back) back.addEventListener('click', () => sessionSet('vt-back', document.body.dataset.app));
      loadAppApk();
    }
  }

  init();
})();
