// Single source of truth for every project on the site, in both languages.
// `stage` is how grown a project is: seedling, budding or evergreen.
export type Lang = 'en' | 'it';
export type Both = Record<Lang, string>;
export type Stage = 'seedling' | 'budding' | 'evergreen';
export type Project = {
  slug: string;
  name: string;
  path: string;
  /** GitHub repository that publishes the Android app. */
  repo?: string;
  /** GitHub repository with the code. */
  source?: string;
  web?: string;
  apk?: boolean;
  tagline: Both;
  features: Record<Lang, { t: string; d: string }[]>;
  stage: Stage;
};

export const projects: Project[] = [
  {
    slug: "sudoku",
    name: "Sudoku",
    path: "/apps/sudoku",
    repo: "egenesi0/sudoku-android",
    web: "https://sudoku.egenesio.com",
    tagline: {
      en: "Six levels, graded by the logic you need to solve them.",
      it: "Sei livelli, valutati in base alla logica che serve per risolverli."
    },
    features: {
      en: [
        {
          t: "Hints that explain",
          d: "Three hints per game. Each one shows the numbers behind the move."
        },
        {
          t: "A puzzle every day",
          d: "The daily challenge fills a monthly calendar, and everyone gets the same grid."
        },
        {
          t: "Works offline",
          d: "Install it from the browser or get the Android app. Your progress stays on your device."
        }
      ],
      it: [
        {
          t: "Aiuti che spiegano",
          d: "Tre aiuti a partita. Ognuno mostra i numeri che portano alla mossa."
        },
        {
          t: "Un puzzle al giorno",
          d: "La sfida del giorno riempie un calendario mensile, e la griglia è uguale per tutti."
        },
        {
          t: "Funziona offline",
          d: "Installalo dal browser o prendi l'app Android. I progressi restano sul tuo dispositivo."
        }
      ]
    },
    stage: "evergreen"
  },
  {
    slug: "tegola",
    name: "Tegola",
    path: "/apps/tegola",
    source: "egenesi0/tegola",
    web: "https://egenesio.itch.io/tegola",
    apk: false,
    tagline: {
      en: "A quiet night of fixing roofs and bonking robots.",
      it: "Una notte tranquilla a riparare tetti e colpire robot."
    },
    features: {
      en: [
        {
          t: "Bonk",
          d: "Tap a robot with the wrench. Scuttlers pop in one hit, Pryers take two, Bruisers four."
        },
        {
          t: "Sweep",
          d: "Robots and crates burst into scraps. Run the wrench over them to pick them up."
        },
        {
          t: "Fix",
          d: "Hold on a broken roof for about a second and three scraps patch it. No health, no timer, no game over."
        }
      ],
      it: [
        {
          t: "Colpisci",
          d: "Tocca un robot con la chiave inglese. Agli Scuttler basta un colpo, ai Pryer due, ai Bruiser quattro."
        },
        {
          t: "Raccogli",
          d: "Robot e casse esplodono in rottami. Passaci sopra con la chiave per raccoglierli."
        },
        {
          t: "Ripara",
          d: "Tieni premuto su un tetto rotto per circa un secondo e tre rottami lo sistemano. Niente vita, niente timer, niente game over."
        }
      ]
    },
    stage: "evergreen"
  },
  {
    slug: "hints",
    name: "hints",
    path: "/apps/hints",
    source: "egenesi0/hints",
    web: "https://github.com/egenesi0/hints/blob/main/docs/setup.md",
    apk: false,
    features: {
      en: [
        {
          t: "Your own library",
          d: "Scan the tags of your music files. Nothing is uploaded."
        },
        {
          t: "Similar artists",
          d: "Get suggestions from Last.fm based on your favourite artists."
        },
        {
          t: "Playlists and export",
          d: "Save playlists and export them as M3U, CSV or JSON."
        },
        {
          t: "Scriptable",
          d: "Every list command can print JSON, so other tools can use the results."
        }
      ],
      it: [
        {
          t: "La tua libreria",
          d: "Legge i tag dei tuoi file musicali. Non carica nulla."
        },
        {
          t: "Artisti simili",
          d: "Suggerimenti da Last.fm, basati sui tuoi artisti preferiti."
        },
        {
          t: "Playlist ed esportazione",
          d: "Salva le playlist ed esportale in M3U, CSV o JSON."
        },
        {
          t: "Per gli script",
          d: "Ogni comando di elenco può stampare JSON, utile per altri strumenti."
        }
      ]
    },
    tagline: {
      en: "Music recommendations from the files you own, in the terminal.",
      it: "Consigli musicali a partire dai file che possiedi, nel terminale."
    },
    stage: "evergreen"
  },
  {
    slug: "wayl",
    name: "WAYL",
    path: "/apps/wayl",
    source: "egenesi0/wayl",
    web: "https://getwayl.com",
    apk: false,
    features: {
      en: [
        {
          t: "Log what you play",
          d: "Search any song, log what you listen to, save songs and build playlists."
        },
        {
          t: "Your own server",
          d: "Runs on a machine you control, with Docker. Your listening stays with you."
        },
        {
          t: "Your music server",
          d: "Connect Plex or Navidrome to see what you play and to stream your own music."
        },
        {
          t: "Open source",
          d: "Free software under the GNU GPL v3, with song data from MusicBrainz and ListenBrainz."
        }
      ],
      it: [
        {
          t: "Registra cosa ascolti",
          d: "Cerca un brano, registra gli ascolti, salva i brani e crea playlist."
        },
        {
          t: "Sul tuo server",
          d: "Gira su una macchina che controlli, con Docker. Gli ascolti restano tuoi."
        },
        {
          t: "Il tuo server musicale",
          d: "Collega Plex o Navidrome per vedere cosa ascolti e per riprodurre la tua musica."
        },
        {
          t: "Open source",
          d: "Software libero sotto GNU GPL v3, con dati dei brani da MusicBrainz e ListenBrainz."
        }
      ]
    },
    tagline: {
      en: "A music log that you run on your own server.",
      it: "Un diario musicale che gira sul tuo server."
    },
    stage: "budding"
  },
  {
    slug: "poesie",
    name: "poesie",
    path: "https://poesie.egenesio.com",
    web: "https://poesie.egenesio.com",
    tagline: {
      en: "Poetry written in the terminal, one poem at a time.",
      it: "Poesia scritta nel terminale, una poesia alla volta."
    },
    features: {
      en: [],
      it: []
    },
    stage: "budding"
  },
  {
    slug: "slate",
    name: "Slate",
    path: "/apps/slate",
    repo: "egenesi0/slate-mobile",
    web: "https://slate.egenesio.com",
    tagline: {
      en: "A weekly planner made of time blocks, for students and people at their first job.",
      it: "Un planner settimanale a blocchi orari, per chi studia o è al primo lavoro."
    },
    features: {
      en: [
        {
          t: "Time blocks",
          d: "Lay out your week in blocks and see where the time goes."
        },
        {
          t: "Plan ahead",
          d: "Move blocks around until the week fits."
        },
        {
          t: "Web and Android",
          d: "Use it in the browser or install the Android app."
        }
      ],
      it: [
        {
          t: "Blocchi orari",
          d: "Organizza la settimana in blocchi e vedi dove va il tempo."
        },
        {
          t: "Pianifica in anticipo",
          d: "Sposta i blocchi finché la settimana torna."
        },
        {
          t: "Web e Android",
          d: "Usalo nel browser o installa l'app Android."
        }
      ]
    },
    stage: "evergreen"
  },
  {
    slug: "palette",
    name: "Palette",
    path: "/apps/palette",
    repo: "egenesi0/palette-mobile",
    source: "egenesi0/colorPaletteGenerator",
    web: "https://palette.egenesio.com",
    tagline: {
      en: "Colour palettes from one tap or a photo, with contrast checks.",
      it: "Palette di colori da un tocco o da una foto, con controllo del contrasto."
    },
    features: {
      en: [
        {
          t: "Harmonious palettes",
          d: "Generate balanced palettes in one tap, or shake the phone for a new one."
        },
        {
          t: "From any photo",
          d: "Pick colours from a picture. The photo is analysed on your device and never uploaded."
        },
        {
          t: "Export anywhere",
          d: "Copy hex codes, or export as CSS, JSON or PNG, and share them with any app."
        }
      ],
      it: [
        {
          t: "Palette armoniche",
          d: "Genera palette bilanciate con un tocco, o scuoti il telefono per una nuova."
        },
        {
          t: "Da una foto qualsiasi",
          d: "Scegli i colori da un'immagine. La foto viene analizzata sul dispositivo e non viene mai caricata."
        },
        {
          t: "Esporta ovunque",
          d: "Copia i codici esadecimali o esportali in CSS, JSON o PNG, e condividili con qualsiasi app."
        }
      ]
    },
    stage: "evergreen"
  },
  {
    slug: "color",
    name: "Color",
    path: "/apps/color",
    repo: "egenesi0/color-game-mobile",
    web: "https://colorgame.egenesio.com",
    tagline: {
      en: "One shade is off. Find it before it gets too close to the others.",
      it: "Una sfumatura è diversa. Trovala prima che somigli troppo alle altre."
    },
    features: {
      en: [
        {
          t: "Quick rounds",
          d: "Short games you can finish in a minute or two."
        },
        {
          t: "Train your eye",
          d: "Spot small differences between shades that look almost identical."
        },
        {
          t: "Web and Android",
          d: "Play in the browser or install the Android app."
        }
      ],
      it: [
        {
          t: "Partite rapide",
          d: "Brevi partite da finire in uno o due minuti."
        },
        {
          t: "Allena l'occhio",
          d: "Riconosci piccole differenze tra sfumature quasi identiche."
        },
        {
          t: "Web e Android",
          d: "Gioca nel browser o installa l'app Android."
        }
      ]
    },
    stage: "evergreen"
  }
];

export const project = (slug: string) => projects.find((p) => p.slug === slug)!;
