// Screenshots of each app: file, size, and what is in the picture.
import type { Both } from './projects';
export type Shot = { src: string; w: number; h: number; alt: Both };

const phone = (slug: string, alts: [string, string][]): Shot[] => alts.map(([en, it], i) => ({ src: `/assets/screens/${slug}-${i + 1}.webp`, w: 540, h: 1200, alt: { en, it } }));

export const shots: Record<string, Shot[]> = {
  sudoku: phone('sudoku', [['A hard game in progress', 'Una partita difficile in corso'], ['A hint that explains why only a 7 fits', 'Un aiuto che spiega perché ci sta solo un 7'], ['The daily challenge and its monthly calendar', 'La sfida del giorno e il suo calendario mensile']]),
  slate: phone('slate', [['A week of blocks, in Italian', 'Una settimana di blocchi'], ['The month view with hours per category, in Italian', 'La vista mensile con le ore per categoria'], ['The list of shifts, in Italian', "L'elenco dei turni"]]),
  palette: phone('palette', [['A palette of five colours with contrast grades', 'Una palette di cinque colori con i voti di contrasto'], ['The colour editor with hue, saturation and lightness', "L'editor dei colori con tonalità, saturazione e luminosità"], ['The export sheet with CSS variables', "L'esportazione con le variabili CSS"]]),
  color: phone('color', [['The start screen', 'La schermata iniziale'], ['Level 8, an 8 by 8 board with one lighter tile', 'Livello 8, una griglia 8 per 8 con una tessera più chiara'], ['The end of a game, showing the tile you missed', 'La fine di una partita, con la tessera che non hai trovato']]),
  tegola: ([['The harbour village on its island at night', "Il villaggio del porto sulla sua isola, di notte"], ['The same roofs under snow at Christmas', 'Gli stessi tetti sotto la neve a Natale'], ['The Halloween village, with a robot going pop', 'Il villaggio di Halloween, con un robot che scoppia']] as const).map(([en, it], i) => ({ src: `/assets/screens/tegola-${i + 1}.webp`, w: 1280, h: 720, alt: { en, it } })),
  wayl: ([['profile', 'Profile with listening stats, top songs and top artists, demo data', 'Profilo con statistiche di ascolto, brani e artisti più ascoltati, dati di prova'], ['songs', 'Song search and saved songs, demo data', 'Ricerca dei brani e brani salvati, dati di prova'], ['playlist', 'A playlist with its share link turned on, demo data', 'Una playlist con il link di condivisione attivo, dati di prova']] as const).map(([f, en, it]) => ({ src: `/assets/projects/wayl/${f}.webp`, w: 1600, h: 1000, alt: { en, it } })),
};
