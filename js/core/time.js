export const HOUR = 3600 * 1000;
export const DAY = 24 * HOUR;

export function dateKey(ms) {
  const d = new Date(ms);
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function daysBetween(keyA, keyB) {
  const [a, b] = [keyA, keyB].map((k) => {
    const [y, m, d] = k.split('-').map(Number);
    return Date.UTC(y, m - 1, d);
  });
  return Math.round((b - a) / DAY);
}

/** ISO-like week key: Monday-based, e.g. 2026-W49. */
export function weekKey(ms) {
  const d = new Date(ms);
  const day = (d.getDay() + 6) % 7; // Mon=0
  const monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - day);
  const jan1 = new Date(monday.getFullYear(), 0, 1);
  const wk = Math.floor((monday - jan1) / DAY / 7) + 1;
  return `${monday.getFullYear()}-W${String(wk).padStart(2, '0')}`;
}

export function weekStart(ms) {
  const d = new Date(ms);
  const day = (d.getDay() + 6) % 7;
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() - day).getTime();
}
