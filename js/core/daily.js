// Roz wala chakkar: Chai Calendar + forgiving streak, missions, Lucky Spin, offline earnings, Welcome Back.
import { dateKey, daysBetween, weekKey, HOUR } from './time.js';
import { mulberry32, hashString, shuffle } from './rng.js';

// ---------- 7-day Chai Calendar ----------
export const CALENDAR = [
  { coins: 50 },
  { coins: 80 },
  { boosters: { hint: 1, undo: 2 } },
  { coins: 120 },
  { gems: 5 },
  { coins: 200, boosters: { kettle: 1 } },
  { gems: 15, card: 'sher' }, // Day 7 clearly best: rare truck-art panel
];

export function defaultDaily() {
  return { lastClaim: null, calendarDay: 0, streak: 0, best: 0, freezes: 1, freezeWeek: null, paused: false };
}

/** Weekly free freeze refill (max 1). */
function refillFreeze(d, now) {
  const wk = weekKey(now);
  if (d.freezeWeek !== wk) {
    d.freezeWeek = wk;
    d.freezes = 1;
  }
}

export function calendarStatus(state, now) {
  const d = state.daily;
  refillFreeze(d, now);
  const today = dateKey(now);
  return { canClaim: d.lastClaim !== today, day: d.calendarDay, reward: CALENDAR[d.calendarDay], streak: d.streak, paused: d.paused, freezes: d.freezes };
}

/**
 * Claim today's calendar reward. Streak never resets:
 * missed day(s) → a free freeze covers one missed day; otherwise the streak pauses (keeps its value).
 */
export function claimCalendar(state, now) {
  const d = state.daily;
  refillFreeze(d, now);
  const today = dateKey(now);
  if (d.lastClaim === today) return null;
  let usedFreeze = false;
  if (d.lastClaim) {
    const gap = daysBetween(d.lastClaim, today);
    if (gap === 1) d.paused = false;
    else if (gap === 2 && d.freezes > 0) {
      d.freezes--;
      usedFreeze = true;
      d.paused = false;
    } else if (gap > 1) d.paused = true; // paused, not reset
  }
  const reward = CALENDAR[d.calendarDay];
  d.streak += 1;
  d.best = Math.max(d.best, d.streak);
  d.calendarDay = (d.calendarDay + 1) % CALENDAR.length;
  d.lastClaim = today;
  return { reward, usedFreeze, streak: d.streak, paused: d.paused };
}

// ---------- Missions ----------
export const DAILY_POOL = [
  { id: 'serve', goal: 10, reward: { coins: 120 } },
  { id: 'sortWin', goal: 3, reward: { coins: 120, boosters: { undo: 1 } } },
  { id: 'perfect', goal: 3, reward: { coins: 150 } },
  { id: 'shiftWin', goal: 2, reward: { coins: 120, boosters: { freeze: 1 } } },
  { id: 'spin', goal: 1, reward: { coins: 80 } },
  { id: 'earn', goal: 400, reward: { boosters: { hint: 1 }, coins: 60 } },
  { id: 'dailyChallenge', goal: 1, reward: { gems: 3 } },
];

export const WEEKLY_POOL = [
  { id: 'shiftWin', goal: 15, reward: { gems: 15, coins: 400 } },
  { id: 'upgrade', goal: 2, reward: { gems: 10, coins: 300 } },
  { id: 'sortWin', goal: 20, reward: { gems: 10, coins: 400 } },
  { id: 'perfect', goal: 40, reward: { gems: 15 } },
  { id: 'dailyChallenge', goal: 3, reward: { gems: 10, boosters: { kettle: 2 } } },
];

export function defaultMissions() {
  return { dayKey: null, daily: [], weekKey: null, weekly: [] };
}

function choose(pool, key, n) {
  const rand = mulberry32(hashString(key));
  return shuffle(pool.slice(), rand).slice(0, n).map((m) => ({ id: m.id, goal: m.goal, reward: m.reward, progress: 0, claimed: false }));
}

export function refreshMissions(state, now) {
  const m = state.missions;
  const dk = dateKey(now);
  const wk = weekKey(now);
  if (m.dayKey !== dk) {
    m.dayKey = dk;
    m.daily = choose(DAILY_POOL, 'd-' + dk, 3);
  }
  if (m.weekKey !== wk) {
    m.weekKey = wk;
    m.weekly = choose(WEEKLY_POOL, 'w-' + wk, 3);
  }
  return m;
}

/** Feed a game event (e.g. 'serve', amount) into all missions. */
export function trackMission(state, id, amount = 1) {
  for (const list of [state.missions.daily, state.missions.weekly])
    for (const ms of list) if (ms.id === id && !ms.claimed) ms.progress = Math.min(ms.goal, ms.progress + amount);
}

export function claimMission(state, list, index) {
  const ms = state.missions[list][index];
  if (!ms || ms.claimed || ms.progress < ms.goal) return null;
  ms.claimed = true;
  return ms.reward;
}

// ---------- Lucky Spin ----------
export const WHEEL = [
  { reward: { coins: 30 }, weight: 22 },
  { reward: { coins: 80 }, weight: 18 },
  { reward: { boosters: { hint: 1 } }, weight: 14 },
  { reward: { gems: 3 }, weight: 10 },
  { reward: { coins: 150 }, weight: 12 },
  { reward: { card: true }, weight: 10 },
  { reward: { boosters: { undo: 2 } }, weight: 10 },
  { reward: { gems: 10 }, weight: 4 },
];

export const MAX_AD_SPINS = 3;

export function defaultSpin() {
  return { day: null, freeUsed: false, adSpins: 0 };
}

export function spinStatus(state, now) {
  const s = state.spin;
  const dk = dateKey(now);
  if (s.day !== dk) Object.assign(s, { day: dk, freeUsed: false, adSpins: 0 });
  return { free: !s.freeUsed, adLeft: MAX_AD_SPINS - s.adSpins };
}

/** Real odds — each segment's chance is weight/total (shown in UI). */
export function spinWheel(state, now, rand, viaAd = false) {
  const st = spinStatus(state, now);
  if (viaAd ? st.adLeft <= 0 : !st.free) return null;
  if (viaAd) state.spin.adSpins++;
  else state.spin.freeUsed = true;
  const total = WHEEL.reduce((a, w) => a + w.weight, 0);
  let r = rand() * total;
  for (let i = 0; i < WHEEL.length; i++) {
    r -= WHEEL[i].weight;
    if (r < 0) return { index: i, reward: WHEEL[i].reward };
  }
  return { index: WHEEL.length - 1, reward: WHEEL[WHEEL.length - 1].reward };
}

export function wheelOdds() {
  const total = WHEEL.reduce((a, w) => a + w.weight, 0);
  return WHEEL.map((w) => Math.round((w.weight / total) * 1000) / 10);
}

// ---------- Offline earnings ----------
export const OFFLINE_CAP_HOURS = 8;

export function offlineEarnings(lastCollect, now, incomePerHour) {
  if (!lastCollect) return { coins: 0, hours: 0, capped: false };
  const hours = Math.max(0, (now - lastCollect) / HOUR);
  const capped = hours >= OFFLINE_CAP_HOURS;
  const eff = Math.min(hours, OFFLINE_CAP_HOURS);
  return { coins: Math.floor(eff * incomePerHour), hours: eff, capped };
}

// ---------- Welcome Back ----------
export function welcomeBack(lastSeen, now) {
  if (!lastSeen) return null;
  const days = Math.floor((now - lastSeen) / (24 * HOUR));
  if (days >= 30) return { days, tier: 3, reward: { coins: 1500, gems: 30, boosters: { hint: 3, kettle: 2, freeze: 2 } } };
  if (days >= 7) return { days, tier: 2, reward: { coins: 800, gems: 15, boosters: { hint: 2, kettle: 1 } } };
  if (days >= 3) return { days, tier: 1, reward: { coins: 300, gems: 5, boosters: { hint: 1 } } };
  return null;
}

/** Chest every 5 cleared levels (sort + serve combined). */
export function chestDue(levelsCleared) {
  return levelsCleared > 0 && levelsCleared % 5 === 0;
}
