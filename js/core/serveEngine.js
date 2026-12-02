// Serve Rush — pure rules for shifts, pours, tips, combos and stars.
import { mulberry32, hashString, pick } from './rng.js';

export const SWEETNESS = ['kam', 'normal', 'zyada'];

// Perfect band per sweetness on a 0..100 pour meter.
export const POUR_TARGETS = {
  kam: { perfect: [58, 68], good: [50, 76] },
  normal: { perfect: [72, 82], good: [64, 88] },
  zyada: { perfect: [86, 95], good: [79, 98] },
};

/** Shift config with the same hard/boss rhythm as Sort: VIP every 10th, Wedding Boss every 25th. */
export function serveShiftConfig(n, { pity = false, menu = ['a', 'b', 'c'] } = {}) {
  const boss = n % 25 === 0;
  const vip = !boss && n % 10 === 0;
  const recovery = n > 1 && (n % 10 === 1 || n % 25 === 1);
  const duration = Math.min(150, 90 + Math.floor((n - 1) / 2) * 5) + (boss ? 30 : 0);
  let patience = Math.max(11, 22 - Math.floor(n / 4)); // seconds a customer waits
  if (vip || boss) patience = Math.max(10, patience - 2);
  if (recovery) patience += 3;
  if (pity) patience = Math.round(patience * 1.3);
  const seats = Math.min(4, 2 + Math.floor((n + 2) / 6));
  const spawnEvery = Math.max(2.2, 6 - n * 0.15); // seconds
  // Expected customers ≈ duration / spawnEvery; ~24 coins per decent serve. 3★ ≈ 65% of that.
  const expected = (duration / spawnEvery) * 24;
  const target = Math.round(expected * 0.65 * (boss ? 1.1 : vip ? 1.05 : 1) * (pity ? 0.8 : 1));
  return {
    level: n, duration, patience, seats, spawnEvery, menu: menu.slice(),
    vip, boss, recovery, pity,
    targets: [Math.round(target * 0.45), Math.round(target * 0.75), target], // 1★, 2★, 3★
  };
}

/** Grade a pour: returns 'perfect' | 'good' | 'weak' | 'spill'. */
export function gradePour(value, sweetness) {
  if (value > 100) return 'spill';
  const t = POUR_TARGETS[sweetness];
  if (value >= t.perfect[0] && value <= t.perfect[1]) return 'perfect';
  if (value >= t.good[0] && value <= t.good[1]) return 'good';
  return 'weak';
}

/** Combo state: 3 perfect in a row → ×2 coins until a non-perfect serve. */
export function nextCombo(combo, grade) {
  if (grade !== 'perfect') return { streak: 0, multiplier: 1 };
  const streak = combo.streak + 1;
  return { streak, multiplier: streak >= 3 ? 2 : 1 };
}

/**
 * Coins for one serve. patienceLeft is 0..1.
 * Perfect Pour = right chai + perfect band + first try (no spill retry).
 */
export function serveCoins({ grade, rightChai, patienceLeft, multiplier = 1, vip = false, regular = false, tipBonus = 0 }) {
  if (!rightChai) return 2;
  const base = vip ? 20 : 10;
  const gradeTip = { perfect: 8, good: 4, weak: 1 }[grade] || 0;
  const speedTip = Math.round(6 * Math.max(0, Math.min(1, patienceLeft)));
  let coins = base + gradeTip + speedTip + (regular ? 3 : 0);
  coins = Math.round(coins * (1 + tipBonus));
  return coins * multiplier;
}

export function shiftStars(score, targets) {
  if (score >= targets[2]) return 3;
  if (score >= targets[1]) return 2;
  if (score >= targets[0]) return 1;
  return 0;
}

/** Near-miss text data for fail screen: how many average serves short of next star. */
export function nearMiss(score, targets) {
  const next = targets.find((t) => score < t);
  if (next === undefined) return null;
  return { coinsShort: next - score, customersShort: Math.max(1, Math.ceil((next - score) / 18)) };
}

/** Deterministic customer stream for a shift. */
export function customerFactory(cfg, regulars = []) {
  const rand = mulberry32(hashString('tt-serve-' + cfg.level + (cfg.pity ? 'p' : '')));
  let count = 0;
  return function next() {
    count++;
    const isBossOrder = cfg.boss && count % 4 === 0;
    const isVip = cfg.vip && count % 3 === 0;
    const reg = regulars.length && rand() < 0.25 ? pick(regulars, rand) : null;
    return {
      id: count,
      chai: pick(cfg.menu, rand),
      sweetness: pick(SWEETNESS, rand),
      qty: isBossOrder ? 3 : 1,
      vip: isVip,
      baraat: isBossOrder,
      regular: reg,
      patience: cfg.patience * (isBossOrder ? 1.8 : 1) * (isVip ? 0.85 : 1),
      faceSeed: Math.floor(rand() * 1000),
    };
  };
}
