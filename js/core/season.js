// Season Pass: 4-week seasons. Free track for everyone; Golden track = cosmetics + convenience only.
// The pass never gates level progress.
import { DAY } from './time.js';

export const SEASON_DAYS = 28;
const EPOCH = new Date(2026, 0, 5).getTime(); // a Monday
export const SEASON_THEMES = [
  { id: 'monsoon', emoji: '🌧️' },
  { id: 'shaadi', emoji: '💍' },
  { id: 'cricket', emoji: '🏏' },
  { id: 'winterFog', emoji: '❄️' },
];
export const TIERS = 20;
export const XP_PER_TIER = 100;
export const GOLD_PRICE = { price: 'Rs 999', usd: 4.99 };

export const FREE_TRACK = Array.from({ length: TIERS }, (_, i) => {
  const n = i + 1;
  if (n % 10 === 0) return { gems: 15, card: true };
  if (n % 5 === 0) return { boosters: { kettle: 1, hint: 1 } };
  if (n % 2 === 0) return { coins: 100 + n * 10 };
  return { boosters: { [['undo', 'freeze', 'time30', 'shuffle'][n % 4]]: 1 } };
});

export const GOLD_TRACK = Array.from({ length: TIERS }, (_, i) => {
  const n = i + 1;
  if (n === 1) return { cosmetic: 'glassGoldRim' };
  if (n === 10) return { cosmetic: 'truckPaintGold' };
  if (n === 20) return { cosmetic: 'outfitSherwani' };
  if (n % 3 === 0) return { gems: 10 };
  return { coins: 150 + n * 15, boosters: { hint: 1 } };
});

export function seasonInfo(now) {
  const idx = Math.floor((now - EPOCH) / (SEASON_DAYS * DAY));
  const start = EPOCH + idx * SEASON_DAYS * DAY;
  return { key: 'S' + idx, theme: SEASON_THEMES[((idx % 4) + 4) % 4], endsAt: start + SEASON_DAYS * DAY };
}

export function defaultSeason() {
  return { key: null, xp: 0, gold: false, claimedFree: [], claimedGold: [] };
}

export function refreshSeason(state, now) {
  const info = seasonInfo(now);
  if (state.season.key !== info.key) state.season = { ...defaultSeason(), key: info.key };
  return state.season;
}

export function addSeasonXp(state, now, xp) {
  refreshSeason(state, now);
  state.season.xp = Math.min(TIERS * XP_PER_TIER, state.season.xp + Math.max(0, Math.round(xp)));
}

export function seasonTier(xp) {
  return Math.min(TIERS, Math.floor(xp / XP_PER_TIER));
}

/** track: 'free' | 'gold'. Returns the reward or null. */
export function claimSeasonReward(state, track, i) {
  const s = state.season;
  if (i >= seasonTier(s.xp)) return null;
  if (track === 'gold' && !s.gold) return null;
  const list = track === 'gold' ? s.claimedGold : s.claimedFree;
  if (list.includes(i)) return null;
  list.push(i);
  return (track === 'gold' ? GOLD_TRACK : FREE_TRACK)[i];
}
