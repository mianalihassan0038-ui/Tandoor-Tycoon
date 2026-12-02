// Pets / helpers — bought and fed with coins (never gems).
import { dateKey, daysBetween } from './time.js';

export const PETS = [
  { id: 'billi', emoji: '🐈', cost: 1500, perk: 'autoServe' }, // serves one customer every ~25s during a shift
  { id: 'tota', emoji: '🦜', cost: 2500, perk: 'dailyBooster' }, // brings a free booster each day
];
export const FEED_COST = 40;
export const AUTO_SERVE_EVERY = 25; // seconds

export function defaultPets() {
  return { owned: [], fed: {}, gift: {}, active: null };
}

export function adoptPet(state, id) {
  const pet = PETS.find((p) => p.id === id);
  if (!pet || state.pets.owned.includes(id) || state.coins < pet.cost) return false;
  state.coins -= pet.cost;
  state.pets.owned.push(id);
  state.pets.fed[id] = null;
  if (!state.pets.active) state.pets.active = id;
  return true;
}

/** Happy if fed today or yesterday — missing a day is forgiven. */
export function isHappy(state, id, now) {
  const f = state.pets.fed[id];
  return !!f && daysBetween(f, dateKey(now)) <= 1;
}

export function feedPet(state, id, now) {
  if (!state.pets.owned.includes(id) || state.coins < FEED_COST) return false;
  if (state.pets.fed[id] === dateKey(now)) return false;
  state.coins -= FEED_COST;
  state.pets.fed[id] = dateKey(now);
  return true;
}

export function petGift(state, now, rand) {
  if (!state.pets.owned.includes('tota') || !isHappy(state, 'tota', now)) return null;
  const today = dateKey(now);
  if (state.pets.gift.tota === today) return null;
  state.pets.gift.tota = today;
  const k = ['hint', 'undo', 'freeze', 'kettle', 'time30'][Math.floor(rand() * 5)];
  return { boosters: { [k]: 1 } };
}

export function serveHelperActive(state, now) {
  return state.pets.owned.includes('billi') && isHappy(state, 'billi', now);
}
