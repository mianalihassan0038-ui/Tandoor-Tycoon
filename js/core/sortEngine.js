// Chai Sort — pure game logic (no DOM). Tubes are strings, bottom → top.
// Each character is a chai colour id from CHAI_COLORS.
import { mulberry32, shuffle, hashString } from './rng.js';

export const CAPACITY = 4;

export const CHAI_COLORS = [
  { id: 'a', key: 'doodhPatti', color: '#C68B59' },
  { id: 'b', key: 'elaichi', color: '#8DBF5A' },
  { id: 'c', key: 'adrak', color: '#E3B23C' },
  { id: 'd', key: 'kesar', color: '#F27A1A' },
  { id: 'e', key: 'kashmiri', color: '#EC8FB0' },
  { id: 'f', key: 'gur', color: '#6E3E1C' },
  { id: 'g', key: 'roohAfza', color: '#C8283F' },
  { id: 'h', key: 'pudina', color: '#2FA58A' },
  { id: 'i', key: 'qehwa', color: '#D8C84A' },
];

export function colorOf(id) {
  return CHAI_COLORS.find((c) => c.id === id);
}

/** Difficulty rhythm: hard every 10th, boss every 25th, recovery right after hard. */
export function sortLevelConfig(n, { pity = false } = {}) {
  const boss = n % 25 === 0;
  const hard = !boss && n % 10 === 0;
  const recovery = n > 1 && (n % 10 === 1 || n % 25 === 1);
  let colors = Math.min(9, 3 + Math.floor(n / 8));
  if (hard || boss) colors = Math.min(9, colors + 1);
  if (recovery) colors = Math.max(3, colors - 1);
  let empty = 2;
  if (pity) {
    colors = Math.max(3, colors - 1);
    empty = 3;
  }
  return { level: n, colors, empty, capacity: CAPACITY, hard, boss, recovery, pity };
}

export function top(tube) {
  return tube.length ? tube[tube.length - 1] : null;
}

export function topRun(tube) {
  if (!tube.length) return 0;
  const c = top(tube);
  let k = 0;
  for (let i = tube.length - 1; i >= 0 && tube[i] === c; i--) k++;
  return k;
}

export function isComplete(tube, cap = CAPACITY) {
  return tube.length === cap && topRun(tube) === cap;
}

export function canPour(tubes, from, to, cap = CAPACITY) {
  if (from === to) return false;
  const a = tubes[from];
  const b = tubes[to];
  if (!a || !a.length) return false;
  if (b.length >= cap) return false;
  if (b.length && top(b) !== top(a)) return false;
  return true;
}

/** Returns { tubes, moved } or null if illegal. Does not mutate input. */
export function pour(tubes, from, to, cap = CAPACITY) {
  if (!canPour(tubes, from, to, cap)) return null;
  const a = tubes[from];
  const b = tubes[to];
  const moved = Math.min(topRun(a), cap - b.length);
  const next = tubes.slice();
  next[from] = a.slice(0, a.length - moved);
  next[to] = b + a.slice(a.length - moved);
  return { tubes: next, moved };
}

export function isSolved(tubes, cap = CAPACITY) {
  return tubes.every((t) => t.length === 0 || isComplete(t, cap));
}

export function hasAnyMove(tubes, cap = CAPACITY) {
  for (let i = 0; i < tubes.length; i++)
    for (let j = 0; j < tubes.length; j++) if (usefulMove(tubes, i, j, cap)) return true;
  return false;
}

function usefulMove(tubes, i, j, cap) {
  if (!canPour(tubes, i, j, cap)) return false;
  const a = tubes[i];
  if (isComplete(a, cap)) return false;
  // Moving a single-colour tube into an empty tube changes nothing.
  if (!tubes[j].length && topRun(a) === a.length) return false;
  return true;
}

function keyOf(tubes) {
  return tubes.slice().sort().join('|');
}

/**
 * Depth-first solver with memo. Returns:
 *  { solvable: true, moves: [[from,to],...] } |
 *  { solvable: false } (proven dead end) |
 *  { solvable: null } (gave up at node limit)
 */
export function solve(tubes, { cap = CAPACITY, limit = 150000 } = {}) {
  const seen = new Set();
  const path = [];
  let nodes = 0;
  let aborted = false;

  function dfs(state) {
    if (isSolved(state, cap)) return true;
    if (++nodes > limit) {
      aborted = true;
      return false;
    }
    const k = keyOf(state);
    if (seen.has(k)) return false;
    seen.add(k);
    const moves = [];
    for (let i = 0; i < state.length; i++) {
      for (let j = 0; j < state.length; j++) {
        if (!usefulMove(state, i, j, cap)) continue;
        // Prefer pours that land on same colour (score 2) or finish a tube.
        const tgt = state[j];
        let score = tgt.length ? 2 : 0;
        const run = topRun(state[i]);
        if (tgt.length + run === cap && (!tgt.length || topRun(tgt) === tgt.length)) score += 3;
        if (run === state[i].length) score -= 1;
        moves.push([score, i, j]);
      }
    }
    moves.sort((x, y) => y[0] - x[0]);
    for (const [, i, j] of moves) {
      const r = pour(state, i, j, cap);
      path.push([i, j]);
      if (dfs(r.tubes)) return true;
      path.pop();
      if (aborted) return false;
    }
    return false;
  }

  const ok = dfs(tubes);
  if (ok) return { solvable: true, moves: path.slice() };
  return { solvable: aborted ? null : false };
}

/** Build a solvable board for a config. Deterministic for a given seed. */
export function generateBoard(cfg, seed) {
  const ids = CHAI_COLORS.slice(0, cfg.colors).map((c) => c.id);
  for (let attempt = 0; attempt < 60; attempt++) {
    const rand = mulberry32(seed + attempt * 7919);
    const balls = [];
    for (const id of ids) for (let k = 0; k < cfg.capacity; k++) balls.push(id);
    shuffle(balls, rand);
    const tubes = [];
    for (let t = 0; t < cfg.colors; t++)
      tubes.push(balls.slice(t * cfg.capacity, (t + 1) * cfg.capacity).join(''));
    if (tubes.some((t) => isComplete(t, cfg.capacity))) continue;
    for (let e = 0; e < cfg.empty; e++) tubes.push('');
    const res = solve(tubes, { cap: cfg.capacity, limit: 200000 });
    if (res.solvable) return { tubes, par: res.moves.length, seed: seed + attempt * 7919 };
  }
  throw new Error('Could not generate solvable board for level ' + cfg.level);
}

export function buildSortLevel(n, opts = {}) {
  const cfg = sortLevelConfig(n, opts);
  const seed = hashString('tt-sort-' + n + (opts.pity ? '-p' : ''));
  return { ...cfg, ...generateBoard(cfg, seed) };
}

/** Same board for everyone on a given date (YYYY-MM-DD). */
export function buildDailyChallenge(dateStr) {
  const rand = mulberry32(hashString('daily-' + dateStr));
  const colors = 6 + Math.floor(rand() * 3);
  const cfg = { level: 0, colors, empty: 2, capacity: CAPACITY, daily: true };
  return { ...cfg, ...generateBoard(cfg, hashString('tt-daily-' + dateStr)) };
}

/** Stars: 3 = clean & near par, boosters cost a star, 1 star always on clear. */
export function sortStars({ moves, par, boostersUsed }) {
  let s = 3;
  if (moves > Math.ceil(par * 1.5) + 2) s--;
  if (boostersUsed > 0) s--;
  return Math.max(1, s);
}
