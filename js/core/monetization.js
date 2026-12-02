// Fair monetization rules. No real ad SDK / store yet — these rules gate a demo provider.
import { dateKey, HOUR } from './time.js';

export const REWARDED_CAP = 5; // per day
export const INTERSTITIAL_GAP_MS = 3 * 60 * 1000;
export const FREE_SESSIONS_NO_ADS = 3;

export const PRODUCTS = {
  starter: { id: 'starter', price: 'Rs 199', usd: 0.99, grant: { coins: 1000, boosters: { hint: 1, undo: 1, kettle: 1 }, card: 'mor' } },
  removeAds: { id: 'removeAds', price: 'Rs 599', usd: 2.49, grant: {} },
  gemsS: { id: 'gemsS', price: 'Rs 149', usd: 0.99, grant: { gems: 40 } },
  gemsM: { id: 'gemsM', price: 'Rs 499', usd: 2.99, grant: { gems: 150 } },
};

// Cosmetics: earned with coins OR gems; never change gameplay stats.
export const COSMETICS = [
  { id: 'glassClassic', slot: 'glass', emoji: '🥛', coins: 0 },
  { id: 'glassCutting', slot: 'glass', emoji: '🥃', coins: 600 },
  { id: 'glassKulhad', slot: 'glass', emoji: '🏺', coins: 1200 },
  { id: 'glassGold', slot: 'glass', emoji: '🏆', gems: 40 },
  { id: 'glassGoldRim', slot: 'glass', emoji: '🌟', pass: true },
  { id: 'outfitKurta', slot: 'outfit', emoji: '👕', coins: 900 },
  { id: 'outfitWaistcoat', slot: 'outfit', emoji: '🦺', gems: 30 },
  { id: 'outfitSherwani', slot: 'outfit', emoji: '🤵🏽', pass: true },
  { id: 'truckPaintRed', slot: 'truck', emoji: '🟥', coins: 800, hue: 0 },
  { id: 'truckPaintBlue', slot: 'truck', emoji: '🟦', coins: 800, hue: 200 },
  { id: 'truckPaintGreen', slot: 'truck', emoji: '🟩', coins: 800, hue: 100 },
  { id: 'truckPaintGold', slot: 'truck', emoji: '🟨', pass: true, hue: 45 },
  { id: 'clothAjrak', slot: 'cloth', emoji: '🟫', coins: 700, color: '#8B1E1E' },
  { id: 'clothPhulkari', slot: 'cloth', emoji: '🌸', coins: 1100, color: '#E9A23B' },
  { id: 'clothNeel', slot: 'cloth', emoji: '🔷', gems: 20, color: '#1F4FA8' },
];

export function defaultShop() {
  return { removeAds: false, payer: false, starterOfferAt: null, starterBought: false, owned: ['glassClassic'], equipped: { glass: 'glassClassic' } };
}

export function defaultAds() {
  return { day: null, rewarded: 0, lastInterstitial: 0 };
}

function rollDay(state, now) {
  const dk = dateKey(now);
  if (state.ads.day !== dk) Object.assign(state.ads, { day: dk, rewarded: 0 });
}

export function rewardedLeft(state, now) {
  rollDay(state, now);
  return Math.max(0, REWARDED_CAP - state.ads.rewarded);
}

export function useRewarded(state, now) {
  if (rewardedLeft(state, now) <= 0) return false;
  state.ads.rewarded++;
  return true;
}

/** Interstitials: only at level-clear, ≥3 min apart, never first 3 sessions, never for payers / Remove Ads. */
export function canShowInterstitial(state, now, placement) {
  if (placement !== 'levelClear') return false;
  if (state.shop.removeAds || state.shop.payer) return false;
  if (state.sessions <= FREE_SESSIONS_NO_ADS) return false;
  return now - state.ads.lastInterstitial >= INTERSTITIAL_GAP_MS;
}

export function markInterstitial(state, now) {
  state.ads.lastInterstitial = now;
}

/** Banner only on menus/map, never during gameplay, never for Remove Ads owners. */
export function canShowBanner(state, screen) {
  return !state.shop.removeAds && !state.shop.payer && ['home', 'dhaba'].includes(screen);
}

/** Starter pack: once, after level 5 or first upgrade, 48h timer. */
export function starterOffer(state, now) {
  const s = state.shop;
  if (s.starterBought) return null;
  const eligible = state.sort.level > 5 || state.serve.level > 5 || Object.keys(state.dhaba.tiers).length > 0;
  if (!eligible) return null;
  if (!s.starterOfferAt) s.starterOfferAt = now;
  const left = s.starterOfferAt + 48 * HOUR - now;
  return left > 0 ? { msLeft: left, product: PRODUCTS.starter } : null;
}
