// Save state + reward granting. Storage is injected so tests can run in Node.
import { defaultDhaba } from './meta.js';
import { defaultCollection, defaultRegulars, drawCard } from './collection.js';
import { defaultDaily, defaultMissions, defaultSpin, trackMission } from './daily.js';
import { defaultEvent, defaultLeague, defaultStreetside } from './liveops.js';
import { defaultShop, defaultAds } from './monetization.js';
import { defaultSeason } from './season.js';
import { defaultPets } from './pets.js';

export const SAVE_KEY = 'tandoor-tycoon-save-v1';

export function defaultState(now = Date.now()) {
  return {
    v: 1,
    lang: 'ru',
    createdAt: now,
    lastSeen: now,
    sessions: 0,
    coins: 100,
    gems: 5,
    stars: 0,
    totalStars: 0,
    boosters: { undo: 3, hint: 2, kettle: 1, shuffle: 1, freeze: 1, time30: 1 },
    sort: { level: 1, fails: 0, best: {} },
    serve: { level: 1, fails: 0, best: {} },
    levelsCleared: 0,
    tutorialDone: false,
    dhaba: defaultDhaba(),
    daily: defaultDaily(),
    missions: defaultMissions(),
    spin: defaultSpin(),
    offline: { lastCollect: now },
    collection: defaultCollection(),
    regulars: defaultRegulars(),
    streetside: defaultStreetside(),
    league: defaultLeague(),
    event: defaultEvent(),
    shop: defaultShop(),
    ads: defaultAds(),
    dailyChallenge: { day: null, done: false },
    season: defaultSeason(),
    pets: defaultPets(),
    minigame: { day: null, freePlayed: false, pending: 0 },
    challenges: { beaten: [] },
    settings: { sound: true, haptics: true },
    stats: { served: 0, perfect: 0, sortWins: 0, shiftWins: 0, coinsEarned: 0 },
  };
}

/** Deep-merge saved data over defaults so new fields appear after updates. */
function merge(base, saved) {
  if (Array.isArray(base) || typeof base !== 'object' || base === null) return saved === undefined ? base : saved;
  const out = { ...base };
  for (const k of Object.keys(saved || {})) out[k] = k in base ? merge(base[k], saved[k]) : saved[k];
  return out;
}

export function loadState(storage, now = Date.now()) {
  try {
    const raw = storage.getItem(SAVE_KEY);
    if (!raw) return defaultState(now);
    return merge(defaultState(now), JSON.parse(raw));
  } catch {
    return defaultState(now);
  }
}

export function saveState(storage, state) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
  } catch {
    /* storage full / private mode — game keeps running */
  }
}

/** Apply a reward object { coins, gems, stars, boosters:{}, card } and return drawn cards. */
export function grant(state, reward, rand = Math.random) {
  const out = { cards: [] };
  if (!reward) return out;
  if (reward.coins) {
    state.coins += reward.coins;
    state.stats.coinsEarned += reward.coins;
    trackMission(state, 'earn', reward.coins);
  }
  if (reward.gems) state.gems += reward.gems;
  if (reward.stars) {
    state.stars += reward.stars;
    state.totalStars += reward.stars;
  }
  for (const [k, v] of Object.entries(reward.boosters || {})) state.boosters[k] = (state.boosters[k] || 0) + v;
  if (reward.cosmetic && !state.shop.owned.includes(reward.cosmetic)) state.shop.owned.push(reward.cosmetic);
  if (reward.card) out.cards.push(drawCard(state, rand, reward.card === true ? null : reward.card));
  for (let i = 0; i < (reward.cards || 0); i++) out.cards.push(drawCard(state, rand));
  return out;
}
