// Recipe Book + Truck-Art Album + Regulars' stories — everything earned by playing.
import { pick } from './rng.js';

export const CARDS = [
  // chai
  { id: 'doodhPatti', emoji: '☕', album: 'recipe' },
  { id: 'elaichi', emoji: '🌿', album: 'recipe' },
  { id: 'adrak', emoji: '🫚', album: 'recipe' },
  { id: 'kesar', emoji: '🌼', album: 'recipe' },
  { id: 'kashmiri', emoji: '🩷', album: 'recipe' },
  { id: 'gur', emoji: '🟫', album: 'recipe' },
  { id: 'roohAfza', emoji: '🍹', album: 'recipe' },
  { id: 'pudina', emoji: '🌱', album: 'recipe' },
  { id: 'qehwa', emoji: '🍵', album: 'recipe' },
  // food
  { id: 'samosa', emoji: '🥟', album: 'recipe' },
  { id: 'pakora', emoji: '🧆', album: 'recipe' },
  { id: 'paratha', emoji: '🫓', album: 'recipe' },
  { id: 'naan', emoji: '🥖', album: 'recipe' },
  { id: 'nihari', emoji: '🍲', album: 'recipe' },
  { id: 'haleem', emoji: '🥣', album: 'recipe' },
  { id: 'seekhKebab', emoji: '🍢', album: 'recipe' },
  { id: 'shamiKebab', emoji: '🧇', album: 'recipe' },
  { id: 'dahiBhalla', emoji: '🥗', album: 'recipe' },
  { id: 'sheerKhurma', emoji: '🍮', album: 'recipe' },
  { id: 'gajarHalwa', emoji: '🥕', album: 'recipe' },
  { id: 'jalebi', emoji: '🍥', album: 'recipe' },
  // truck art
  { id: 'mor', emoji: '🦚', album: 'truck' },
  { id: 'phool', emoji: '🌺', album: 'truck' },
  { id: 'chandTara', emoji: '🌙', album: 'truck' },
  { id: 'aankh', emoji: '👁️', album: 'truck' },
  { id: 'machli', emoji: '🐟', album: 'truck' },
  { id: 'parinda', emoji: '🕊️', album: 'truck' },
  { id: 'sher', emoji: '🦁', album: 'truck', rare: true },
  { id: 'dil', emoji: '💖', album: 'truck' },
];

export const SETS = [
  { id: 'chaiSet', cards: ['doodhPatti', 'elaichi', 'adrak', 'kesar', 'kashmiri'], gems: 10, tipBonus: 0.03 },
  { id: 'nashtaSet', cards: ['paratha', 'naan', 'nihari', 'jalebi'], gems: 10, tipBonus: 0.03 },
  { id: 'iftarSet', cards: ['samosa', 'pakora', 'dahiBhalla', 'roohAfza'], gems: 15, tipBonus: 0.04 },
  { id: 'eidSet', cards: ['sheerKhurma', 'shamiKebab', 'seekhKebab', 'haleem'], gems: 15, tipBonus: 0.04 },
  { id: 'winterSet', cards: ['gajarHalwa', 'gur', 'qehwa', 'pudina'], gems: 10, tipBonus: 0.03 },
  { id: 'truckClassic', cards: ['mor', 'phool', 'chandTara', 'aankh'], gems: 15, tipBonus: 0.03 },
  { id: 'truckRoyal', cards: ['machli', 'parinda', 'sher', 'dil'], gems: 20, tipBonus: 0.05 },
];

export const DUPLICATE_COINS = 25;

export function defaultCollection() {
  return { cards: {}, setsClaimed: [] };
}

/** Draw one card. Rare cards are 1/4 as likely. Duplicates pay coins. Mutates state. */
export function drawCard(state, rand, forcedId = null) {
  const pool = [];
  for (const c of CARDS) for (let k = 0; k < (c.rare ? 1 : 4); k++) pool.push(c);
  const card = forcedId ? CARDS.find((c) => c.id === forcedId) : pick(pool, rand);
  const owned = state.collection.cards[card.id] || 0;
  state.collection.cards[card.id] = owned + 1;
  const duplicate = owned > 0;
  if (duplicate) state.coins += DUPLICATE_COINS;
  return { card, duplicate, coins: duplicate ? DUPLICATE_COINS : 0 };
}

export function setStatus(state, set) {
  const have = set.cards.filter((id) => state.collection.cards[id]).length;
  return { have, total: set.cards.length, complete: have === set.cards.length, claimed: state.collection.setsClaimed.includes(set.id) };
}

export function claimSet(state, setId) {
  const set = SETS.find((s) => s.id === setId);
  const st = setStatus(state, set);
  if (!st.complete || st.claimed) return null;
  state.collection.setsClaimed.push(setId);
  state.gems += set.gems;
  return { gems: set.gems, tipBonus: set.tipBonus };
}

export function collectionTipBonus(state) {
  return SETS.filter((s) => state.collection.setsClaimed.includes(s.id)).reduce((a, s) => a + s.tipBonus, 0);
}

// ---- Regulars ----
export const REGULARS = [
  { id: 'sherKhan', emoji: '🚛', fav: 'a' },
  { id: 'zara', emoji: '🎓', fav: 'b' },
  { id: 'bashir', emoji: '🛺', fav: 'c' },
  { id: 'nasreen', emoji: '👩‍⚕️', fav: 'a' },
  { id: 'siddiqui', emoji: '👨‍🏫', fav: 'd' },
  { id: 'rubina', emoji: '🖐️', fav: 'e' },
  { id: 'faizi', emoji: '🪁', fav: 'c' },
  { id: 'pappu', emoji: '🏏', fav: 'b' },
];

// Serves needed to unlock beat 1, 2, 3.
export const BEAT_AT = [1, 4, 9];

export function defaultRegulars() {
  return {};
}

/** Record a serve for a regular; returns the newly unlocked beat index or -1. */
export function serveRegular(state, regId) {
  const r = (state.regulars[regId] ||= { served: 0, beats: 0 });
  r.served++;
  if (r.beats < BEAT_AT.length && r.served >= BEAT_AT[r.beats]) {
    r.beats++;
    return r.beats - 1;
  }
  return -1;
}

/** Regulars appear in shifts once the player reaches certain serve levels. */
export function unlockedRegulars(serveLevel) {
  return REGULARS.slice(0, Math.min(REGULARS.length, 2 + Math.floor(serveLevel / 3)));
}
