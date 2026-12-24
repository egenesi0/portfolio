// Addresses. English lives at the root and Italian under /it/, apart from the CV, which has always been at /cv/it/.
import type { Lang } from './projects';

export const to = (lang: Lang, path: string) =>
  lang === 'en' ? path : path === '/cv/' ? '/cv/it/' : '/it' + path;

export const SITE = 'https://egenesio.com';

export const contacts = [
  { key: 'email', name: 'Email', value: 'egenesio@proton.me', href: 'mailto:egenesio@proton.me' },
  { key: 'github', name: 'GitHub', value: 'egenesi0', href: 'https://github.com/egenesi0' },
  { key: 'linkedin', name: 'LinkedIn', value: 'egenesi0', href: 'https://www.linkedin.com/in/egenesi0' },
  { key: 'bluesky', name: 'Bluesky', value: 'egenesio.com', href: 'https://bsky.app/profile/egenesio.com' },
  { key: 'instagram', name: 'Instagram', value: 'egenesio_', href: 'https://www.instagram.com/egenesio_' },
  { key: 'itch', name: 'itch.io', value: 'egenesio', href: 'https://egenesio.itch.io/' },
  { key: 'kofi', name: 'Ko-fi', value: 'egenesio', href: 'https://ko-fi.com/egenesio' },
];
