// Dhaba meta — stars (never sold) build and decorate zones. Next zone is visible but locked.

export const ZONES = [
  {
    id: 'highway', emoji: '🛣️',
    items: [
      { id: 'kettle', emoji: '🫖', kind: 'speed' },
      { id: 'tandoor', emoji: '🔥', kind: 'speed' },
      { id: 'tables', emoji: '🪑', kind: 'holding' },
      { id: 'charpoy', emoji: '🛏️', kind: 'holding' },
      { id: 'lights', emoji: '✨', kind: 'decor' },
      { id: 'truckArt', emoji: '🚚', kind: 'decor' },
    ],
  },
  {
    id: 'station', emoji: '🚉',
    items: [
      { id: 'samovar', emoji: '⚗️', kind: 'speed' },
      { id: 'tawa', emoji: '🍳', kind: 'speed' },
      { id: 'benches', emoji: '🪵', kind: 'holding' },
      { id: 'clock', emoji: '🕰️', kind: 'holding' },
      { id: 'radio', emoji: '📻', kind: 'decor' },
      { id: 'banners', emoji: '🎏', kind: 'decor' },
    ],
  },
  {
    id: 'foodStreet', emoji: '🏮',
    items: [
      { id: 'grill', emoji: '🍢', kind: 'speed' },
      { id: 'bigTandoor', emoji: '🫓', kind: 'speed' },
      { id: 'rooftop', emoji: '🏙️', kind: 'holding' },
      { id: 'lamps', emoji: '🪔', kind: 'holding' },
      { id: 'stage', emoji: '🎶', kind: 'decor' },
      { id: 'rickshawArt', emoji: '🛺', kind: 'decor' },
    ],
  },
];

export const MAX_TIER = 3;

export function tierCost(zoneIndex, nextTier) {
  return nextTier * (zoneIndex + 1);
}

export function defaultDhaba() {
  return { zone: 0, tiers: {}, chestsOpened: [] };
}

export function itemTier(dhaba, itemId) {
  return dhaba.tiers[itemId] || 0;
}

export function zoneProgress(dhaba, zoneIndex) {
  const z = ZONES[zoneIndex];
  const done = z.items.reduce((s, it) => s + itemTier(dhaba, it.id), 0);
  return { done, total: z.items.length * MAX_TIER };
}

export function isZoneComplete(dhaba, zoneIndex) {
  const p = zoneProgress(dhaba, zoneIndex);
  return p.done === p.total;
}

/** Upgrade an item in the current zone. Returns { ok, cost, zoneComplete, reason }. Mutates state. */
export function upgradeItem(state, itemId) {
  const zi = state.dhaba.zone;
  const zone = ZONES[zi];
  if (!zone || !zone.items.find((i) => i.id === itemId)) return { ok: false, reason: 'locked' };
  const cur = itemTier(state.dhaba, itemId);
  if (cur >= MAX_TIER) return { ok: false, reason: 'max' };
  const cost = tierCost(zi, cur + 1);
  if (state.stars < cost) return { ok: false, reason: 'stars', cost };
  state.stars -= cost;
  state.dhaba.tiers[itemId] = cur + 1;
  return { ok: true, cost, zoneComplete: isZoneComplete(state.dhaba, zi) };
}

/** Area Chest when a zone completes; moves to next zone if one exists. */
export function claimAreaChest(state, zoneIndex) {
  if (!isZoneComplete(state.dhaba, zoneIndex)) return null;
  if (state.dhaba.chestsOpened.includes(zoneIndex)) return null;
  state.dhaba.chestsOpened.push(zoneIndex);
  if (zoneIndex === state.dhaba.zone && zoneIndex < ZONES.length - 1) state.dhaba.zone = zoneIndex + 1;
  return { coins: 500 * (zoneIndex + 1), gems: 10, boosters: { hint: 2, kettle: 1, freeze: 1 }, cards: 2 };
}

export function totalTiers(dhaba) {
  return Object.values(dhaba.tiers).reduce((a, b) => a + b, 0);
}

function tiersOfKind(dhaba, kind) {
  let s = 0;
  for (const z of ZONES) for (const it of z.items) if (it.kind === kind) s += itemTier(dhaba, it.id);
  return s;
}

/** What the built dhaba gives back: offline income, tip bonus, extra patience. */
export function dhabaBonuses(dhaba) {
  return {
    incomePerHour: 20 + 6 * totalTiers(dhaba),
    tipBonus: 0.02 * tiersOfKind(dhaba, 'decor'),
    patienceBonus: 0.4 * tiersOfKind(dhaba, 'speed'),
    pourSpeed: 1 + 0.03 * tiersOfKind(dhaba, 'speed'),
  };
}
