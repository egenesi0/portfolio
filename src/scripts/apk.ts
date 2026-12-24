// Finds the newest APK of the app on GitHub, so the download is one click. Remembered for ten minutes.
type Release = { version: string; url: string | null; size: number };
type Answer = { tag_name: string; assets?: { name: string; size: number; browser_download_url: string }[] };

const link = document.querySelector<HTMLAnchorElement>('[data-apk]');
const note = document.querySelector<HTMLElement>('[data-apk-note]');

async function latest(repo: string): Promise<Release> {
  const key = 'apk:' + repo;
  try {
    const kept = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (kept && Date.now() - kept.at < 600_000) return kept.data;
  } catch { /* storage is off */ }
  const res = await fetch(`https://api.github.com/repos/${repo}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error('HTTP ' + res.status);
  const release = (await res.json()) as Answer;
  const files = (release.assets ?? []).filter((a) => /\.apk$/i.test(a.name) && !/^dev-/i.test(a.name));
  // A file with a version in its name is the released one.
  files.sort((a, b) => Number(/\d+\.\d+/.test(b.name)) - Number(/\d+\.\d+/.test(a.name)));
  const data = { version: release.tag_name, url: files[0]?.browser_download_url ?? null, size: files[0]?.size ?? 0 };
  try { sessionStorage.setItem(key, JSON.stringify({ at: Date.now(), data })); } catch { /* storage is off */ }
  return data;
}

async function find(a: HTMLAnchorElement, say: HTMLElement) {
  say.textContent = say.dataset.checking!;
  try {
    const r = await latest(a.dataset.apk!);
    if (r.url) a.href = r.url;
    const mb = new Intl.NumberFormat(document.documentElement.lang, { maximumFractionDigits: 1 }).format(r.size / 1048576);
    say.textContent = r.url ? `APK ${r.version}, ${mb} MB` : say.dataset.failed!;
  } catch {
    say.textContent = say.dataset.failed!;
  }
}
if (link && note) find(link, note);
