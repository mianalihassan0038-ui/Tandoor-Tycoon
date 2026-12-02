// Event template #1 (weekly tournament) + Rush League + Streetside page.
// One template, many skins: festivals only change theme, colours, dish and copy.
import { weekKey, weekStart, DAY } from './time.js';
import { mulberry32, hashString, pick } from './rng.js';

// Approximate date windows (month-day, inclusive). Islamic dates shift every year;
// update RAMZAN/EID windows per year before each season.
export const EVENT_THEMES = [
  { id: 'ramzan', emoji: '🌙', color: '#2E6B5A', dish: 'dahiBhalla', windows: [['2027-02-08', '2027-03-09']] },
  { id: 'eidFitr', emoji: '🌙', color: '#3B7D3A', dish: 'sheerKhurma', windows: [['2027-03-10', '2027-03-14']] },
  { id: 'eidAdha', emoji: '🐐', color: '#8A4B1E', dish: 'seekhKebab', windows: [['2027-05-16', '2027-05-20']] },
  { id: 'cricket', emoji: '🏏', color: '#1F5FA8', dish: 'samosa', windows: [['2027-02-20', '2027-03-20']] },
  { id: 'independence', emoji: '🇵🇰', color: '#11663A', dish: 'jalebi', windows: [['08-10', '08-16']] },
  { id: 'monsoon', emoji: '🌧️', color: '#3D6E8F', dish: 'pakora', windows: [['07-01', '08-31']] },
  { id: 'basant', emoji: '🪁', color: '#C9A100', dish: 'paratha', windows: [['02-01', '02-15']] },
  { id: 'shaadi', emoji: '💍', color: '#A8325E', dish: 'seekhKebab', windows: [['11-15', '12-20']] },
  { id: 'winterFog', emoji: '❄️', color: '#5B6B7A', dish: 'gajarHalwa', windows: [['12-21', '01-31']] },
];

const DEFAULT_THEME = { id: 'chaiCup', emoji: '🏆', color: '#C75300', dish: 'doodhPatti' };

function inWindow(ms, [from, to]) {
  const d = new Date(ms);
  if (from.length === 10) {
    const [a, b] = [from, to].map((s) => new Date(s + 'T00:00:00').getTime());
    return ms >= a && ms < b + DAY;
  }
  const md = (d.getMonth() + 1) * 100 + d.getDate();
  const [f, t] = [from, to].map((s) => Number(s.replace('-', '')));
  return f <= t ? md >= f && md <= t : md >= f || md <= t; // wraps year end
}

export function currentTheme(ms) {
  // Dated (year-specific) windows win over yearly ones.
  const dated = EVENT_THEMES.find((t) => t.windows.some((w) => w[0].length === 10 && inWindow(ms, w)));
  if (dated) return dated;
  return EVENT_THEMES.find((t) => t.windows.some((w) => w[0].length === 5 && inWindow(ms, w))) || DEFAULT_THEME;
}

export const EVENT_MILESTONES = [
  { points: 150, reward: { coins: 150 } },
  { points: 400, reward: { boosters: { hint: 1, freeze: 1 } } },
  { points: 800, reward: { gems: 10 } },
  { points: 1400, reward: { card: true, coins: 300 } },
  { points: 2200, reward: { gems: 20 } },
];

export function defaultEvent() {
  return { key: null, theme: null, points: 0, claimed: [] };
}

export function refreshEvent(state, now) {
  const wk = weekKey(now);
  if (state.event.key !== wk) state.event = { key: wk, theme: currentTheme(now).id, points: 0, claimed: [] };
  return state.event;
}

export function addEventPoints(state, now, pts) {
  refreshEvent(state, now);
  state.event.points += Math.max(0, Math.round(pts));
}

export function claimEventMilestone(state, i) {
  const m = EVENT_MILESTONES[i];
  if (!m || state.event.points < m.points || state.event.claimed.includes(i)) return null;
  state.event.claimed.push(i);
  return m.reward;
}

// ---------- Rush League (practice league with simulated rivals until online board exists) ----------
export const TIERS = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];
const BOT_NAMES = ['Ali', 'Ayesha', 'Bilal', 'Hira', 'Usman', 'Sana', 'Raza', 'Mehak', 'Imran', 'Noor', 'Kashif', 'Fatima', 'Danish', 'Iqra', 'Hamza', 'Zoya', 'Arjun', 'Priya', 'Rafiq'];
const CITIES = ['Lahore', 'Karachi', 'Pindi', 'Multan', 'Peshawar', 'Dhaka', 'Delhi', 'Hyderabad', 'Faisalabad', 'Quetta'];

export function defaultLeague() {
  return { key: null, tier: 0, score: 0, lastResult: null };
}

export function refreshLeague(state, now) {
  const L = state.league;
  const wk = weekKey(now);
  if (L.key === wk) return L;
  if (L.key) {
    // settle last week
    const rank = leagueTable(state, weekStart(now) - 1).findIndex((r) => r.you) + 1;
    const promoted = rank > 0 && rank <= 5 && L.tier < TIERS.length - 1;
    const demoted = rank >= 18 && L.tier > 0;
    L.lastResult = { rank, promoted, demoted, fromTier: L.tier };
    if (promoted) L.tier++;
    if (demoted) L.tier--;
  }
  L.key = wk;
  L.score = 0;
  return L;
}

export function leagueTable(state, now) {
  const L = state.league;
  const rand = mulberry32(hashString('league-' + L.key + '-' + L.tier));
  const elapsed = Math.min(1, Math.max(0.05, (now - weekStart(now)) / (7 * DAY)));
  const rows = BOT_NAMES.map((n) => {
    const weekly = (600 + rand() * 2600) * (1 + L.tier * 0.6);
    return { name: n, city: pick(CITIES, rand), score: Math.round(weekly * elapsed * (0.7 + rand() * 0.6)), you: false };
  });
  rows.push({ name: 'You', city: '', score: L.score, you: true });
  rows.sort((a, b) => b.score - a.score);
  return rows;
}

/** "You beat X% of players" — computed from the practice league table, labelled as such in UI. */
export function beatPercent(state, now) {
  const t = leagueTable(state, now);
  const idx = t.findIndex((r) => r.you);
  return Math.round(((t.length - 1 - idx) / (t.length - 1)) * 100);
}

// ---------- Streetside (simulated in-game social page, no real users) ----------
export function defaultStreetside() {
  return { followers: 12, posts: [], treats: [] };
}

export const FOLLOWER_TREATS = [50, 200, 500, 1000, 2500];

export function addPost(state, now, type, data = {}) {
  const rand = mulberry32(hashString(type + now));
  const likes = 5 + Math.floor(rand() * 20) + Math.floor(state.streetside.followers * (0.1 + rand() * 0.2));
  const gain = 2 + Math.floor(rand() * 6) + (type === 'glowUp' ? 15 : 0);
  state.streetside.followers += gain;
  state.streetside.posts.unshift({ t: now, type, data, likes, comment: Math.floor(rand() * 6) });
  state.streetside.posts = state.streetside.posts.slice(0, 30);
  const treat = FOLLOWER_TREATS.find((f) => state.streetside.followers >= f && !state.streetside.treats.includes(f));
  if (treat) {
    state.streetside.treats.push(treat);
    return { treat, reward: { coins: treat, gems: 5 } };
  }
  return null;
}
