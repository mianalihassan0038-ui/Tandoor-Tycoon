import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/core/sortEngine.js';
import * as V from '../js/core/serveEngine.js';
import * as M from '../js/core/meta.js';
import * as D from '../js/core/daily.js';
import * as L from '../js/core/liveops.js';
import * as $ from '../js/core/monetization.js';
import { defaultState, grant, loadState, saveState } from '../js/core/state.js';
import { mulberry32 } from '../js/core/rng.js';
import { DAY, HOUR } from '../js/core/time.js';

const T0 = new Date('2026-12-02T10:00:00').getTime();

test('every sort level 1-120 is solver-checked and deterministic', () => {
  for (let n = 1; n <= 120; n++) {
    const a = S.buildSortLevel(n);
    const b = S.buildSortLevel(n);
    assert.deepEqual(a.tubes, b.tubes);
    assert.equal(S.solve(a.tubes).solvable, true, 'level ' + n);
  }
});

test('difficulty rhythm: hard every 10, boss every 25, recovery after', () => {
  assert.equal(S.sortLevelConfig(10).hard, true);
  assert.equal(S.sortLevelConfig(25).boss, true);
  assert.ok(S.sortLevelConfig(11).colors < S.sortLevelConfig(10).colors);
  const p = S.sortLevelConfig(30, { pity: true });
  assert.equal(p.empty, 3);
});

test('pour rules', () => {
  const t = ['aab', 'b', '', 'aaaa'];
  assert.equal(S.canPour(t, 0, 1), true);
  assert.equal(S.canPour(t, 0, 3), false); // full
  assert.deepEqual(S.pour(t, 0, 1).tubes, ['aa', 'bb', '', 'aaaa']);
  assert.equal(S.isSolved(['aaaa', '', 'bbbb']), true);
  assert.equal(S.solve(['ab', 'ba', 'ab', 'ba'], { cap: 2 }).solvable, false);
});

test('daily challenge same for everyone on a date', () => {
  assert.deepEqual(S.buildDailyChallenge('2026-12-02').tubes, S.buildDailyChallenge('2026-12-02').tubes);
});

test('serve: perfect pour, combo x2 after 3 perfects, stars', () => {
  assert.equal(V.gradePour(77, 'normal'), 'perfect');
  assert.equal(V.gradePour(101, 'normal'), 'spill');
  let c = { streak: 0, multiplier: 1 };
  for (let i = 0; i < 3; i++) c = V.nextCombo(c, 'perfect');
  assert.equal(c.multiplier, 2);
  assert.equal(V.nextCombo(c, 'good').multiplier, 1);
  const cfg = V.serveShiftConfig(1);
  assert.ok(cfg.duration >= 90 && cfg.duration <= 150);
  assert.equal(V.shiftStars(cfg.targets[0], cfg.targets), 1);
  assert.ok(V.serveShiftConfig(25).boss && V.serveShiftConfig(10).vip);
  assert.ok(V.serveShiftConfig(30).duration <= 180);
});

test('meta: stars build items, zone completes into Area Chest and next zone', () => {
  const s = defaultState(T0);
  s.stars = 1000;
  for (const it of M.ZONES[0].items) for (let k = 0; k < 3; k++) assert.equal(M.upgradeItem(s, it.id).ok, true);
  assert.equal(M.isZoneComplete(s.dhaba, 0), true);
  const chest = M.claimAreaChest(s, 0);
  assert.ok(chest.coins > 0);
  assert.equal(s.dhaba.zone, 1);
  assert.equal(M.claimAreaChest(s, 0), null);
  assert.equal(M.upgradeItem(s, 'kettle').ok, false); // old zone item not upgradable now
});

test('streak never resets: freeze covers 1 missed day, otherwise pauses', () => {
  const s = defaultState(T0);
  D.claimCalendar(s, T0);
  D.claimCalendar(s, T0 + DAY);
  assert.equal(s.daily.streak, 2);
  assert.equal(D.claimCalendar(s, T0 + DAY), null); // same day
  const r = D.claimCalendar(s, T0 + 3 * DAY); // missed 1 day
  assert.equal(r.usedFreeze, true);
  const r2 = D.claimCalendar(s, T0 + 10 * DAY); // missed many
  assert.equal(r2.paused, true);
  assert.equal(s.daily.streak, 4);
});

test('missions: progress and claim', () => {
  const s = defaultState(T0);
  D.refreshMissions(s, T0);
  assert.equal(s.missions.daily.length, 3);
  assert.equal(s.missions.weekly.length, 3);
  const m = s.missions.daily[0];
  D.trackMission(s, m.id, 9999);
  assert.ok(D.claimMission(s, 'daily', 0));
  assert.equal(D.claimMission(s, 'daily', 0), null);
});

test('offline earnings capped at 8h; welcome back tiers', () => {
  assert.equal(D.offlineEarnings(T0, T0 + 2 * HOUR, 30).coins, 60);
  const e = D.offlineEarnings(T0, T0 + 20 * HOUR, 30);
  assert.equal(e.coins, 240);
  assert.equal(e.capped, true);
  assert.equal(D.welcomeBack(T0, T0 + DAY), null);
  assert.equal(D.welcomeBack(T0, T0 + 8 * DAY).tier, 2);
});

test('spin: 1 free per day + max ad spins; odds add to 100', () => {
  const s = defaultState(T0);
  const r = mulberry32(1);
  assert.ok(D.spinWheel(s, T0, r));
  assert.equal(D.spinWheel(s, T0, r), null);
  for (let i = 0; i < D.MAX_AD_SPINS; i++) assert.ok(D.spinWheel(s, T0, r, true));
  assert.equal(D.spinWheel(s, T0, r, true), null);
  assert.ok(D.spinWheel(s, T0 + DAY, r));
  assert.ok(Math.abs(D.wheelOdds().reduce((a, b) => a + b, 0) - 100) < 0.5);
});

test('monetization: no interstitial first 3 sessions, for payers, or mid-level', () => {
  const s = defaultState(T0);
  s.sessions = 2;
  assert.equal($.canShowInterstitial(s, T0, 'levelClear'), false);
  s.sessions = 5;
  assert.equal($.canShowInterstitial(s, T0, 'levelClear'), true);
  assert.equal($.canShowInterstitial(s, T0, 'levelStart'), false);
  $.markInterstitial(s, T0);
  assert.equal($.canShowInterstitial(s, T0 + 60000, 'levelClear'), false);
  s.shop.removeAds = true;
  assert.equal($.canShowInterstitial(s, T0 + DAY, 'levelClear'), false);
  for (let i = 0; i < $.REWARDED_CAP; i++) assert.equal($.useRewarded(s, T0), true);
  assert.equal($.useRewarded(s, T0), false);
  assert.equal($.canShowBanner(defaultState(), 'sort'), false);
});

test('starter pack appears once after level 5 with 48h timer', () => {
  const s = defaultState(T0);
  assert.equal($.starterOffer(s, T0), null);
  s.sort.level = 6;
  assert.ok($.starterOffer(s, T0));
  assert.equal($.starterOffer(s, T0 + 49 * HOUR), null);
});

test('event theme template + league + streetside', () => {
  assert.equal(L.currentTheme(new Date('2026-12-02T12:00:00').getTime()).id, 'shaadi');
  assert.equal(L.currentTheme(new Date('2027-02-15T12:00:00').getTime()).id, 'ramzan');
  assert.equal(L.currentTheme(new Date('2026-07-15T12:00:00').getTime()).id, 'monsoon');
  assert.equal(L.currentTheme(new Date('2026-10-01T12:00:00').getTime()).id, 'chaiCup');
  const s = defaultState(T0);
  L.refreshEvent(s, T0);
  L.addEventPoints(s, T0, 500);
  assert.ok(L.claimEventMilestone(s, 1));
  L.refreshLeague(s, T0);
  s.league.score = 999999;
  assert.equal(L.beatPercent(s, T0), 100);
  L.refreshLeague(s, T0 + 7 * DAY);
  assert.equal(s.league.tier, 1);
  for (let i = 0; i < 20; i++) L.addPost(s, T0 + i, 'glowUp');
  assert.ok(s.streetside.followers > 50);
});

test('save/load roundtrip with defaults merged', () => {
  const store = new Map();
  const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
  const s = defaultState(T0);
  grant(s, { coins: 50, boosters: { hint: 2 }, card: 'sher' }, mulberry32(3));
  saveState(storage, s);
  const back = loadState(storage, T0);
  assert.equal(back.coins, 150);
  assert.equal(back.boosters.hint, 4);
  assert.equal(back.collection.cards.sher, 1);
});

import * as SP from '../js/core/season.js';
import * as PT from '../js/core/pets.js';

test('season pass: free track for all, gold needs purchase, resets per season', () => {
  const s = defaultState(T0);
  SP.refreshSeason(s, T0);
  SP.addSeasonXp(s, T0, 350);
  assert.equal(SP.seasonTier(s.season.xp), 3);
  assert.ok(SP.claimSeasonReward(s, 'free', 0));
  assert.equal(SP.claimSeasonReward(s, 'free', 0), null);
  assert.equal(SP.claimSeasonReward(s, 'free', 3), null); // not reached
  assert.equal(SP.claimSeasonReward(s, 'gold', 0), null);
  s.season.gold = true;
  assert.ok(SP.claimSeasonReward(s, 'gold', 0));
  SP.refreshSeason(s, T0 + 30 * DAY);
  assert.equal(s.season.xp, 0);
  assert.equal(s.season.gold, false);
});

test('pets: bought with coins, fed daily, one missed day forgiven', () => {
  const s = defaultState(T0);
  s.coins = 5000;
  assert.equal(PT.adoptPet(s, 'billi'), true);
  assert.equal(PT.serveHelperActive(s, T0), false);
  assert.equal(PT.feedPet(s, 'billi', T0), true);
  assert.equal(PT.feedPet(s, 'billi', T0), false);
  assert.equal(PT.serveHelperActive(s, T0 + DAY), true);
  assert.equal(PT.serveHelperActive(s, T0 + 3 * DAY), false);
  PT.adoptPet(s, 'tota');
  PT.feedPet(s, 'tota', T0);
  assert.ok(PT.petGift(s, T0, mulberry32(1)));
  assert.equal(PT.petGift(s, T0, mulberry32(1)), null);
});
