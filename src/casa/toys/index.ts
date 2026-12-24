import { attic } from './attic';
import { color } from './color';
import { door } from './door';
import { flat } from './flat';
import { hints } from './hints';
import { palette } from './palette';
import { poesie } from './poesie';
import { slate } from './slate';
import { sudoku } from './sudoku';
import type { Setting, Toy } from './toy';
import { wayl } from './wayl';

export const toys: Record<string, (s: Setting) => Toy> = { a1: attic, sudoku, palette, color, wayl, hints, slate, poesie, flat, door };
export type { Setting, Toy } from './toy';
