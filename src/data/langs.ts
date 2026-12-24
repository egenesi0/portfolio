// Every page is built twice. English has no prefix, Italian lives under /it/.
import type { Lang } from './projects';
export const bothLanguages = () => [undefined, 'it'].map((lang) => ({ params: { lang } }));
export const langOf = (param: string | undefined): Lang => (param === 'it' ? 'it' : 'en');
