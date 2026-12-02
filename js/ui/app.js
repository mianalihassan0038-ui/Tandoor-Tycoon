// App shell: state, header, navigation, modals, rewards, ads (demo), level results.
import { loadState, saveState, grant } from '../core/state.js';
import { dhabaBonuses, ZONES } from '../core/meta.js';
import { offlineEarnings, welcomeBack, refreshMissions, trackMission, chestDue, calendarStatus } from '../core/daily.js';
import { refreshEvent, refreshLeague, addEventPoints, addPost, currentTheme, beatPercent } from '../core/liveops.js';
import { canShowInterstitial, markInterstitial, canShowBanner, useRewarded, rewardedLeft, starterOffer } from '../core/monetization.js';
import { serveRegular } from '../core/collection.js';
import { t, setLang, radioLines, itemName, regText } from './i18n.js';
import { h, clear, fmt, rewardText } from './dom.js';
import { sfx, setAudioSettings } from './audio.js';
import { renderHome } from './homeView.js';
import { renderSort } from './sortView.js';
import { renderServe } from './serveView.js';
import { renderDhaba } from './dhabaView.js';
import { shareLevelCard } from './share.js';
import { refreshSeason, addSeasonXp } from '../core/season.js';
import { petGift } from '../core/pets.js';
import { openMinigamePicker } from './minigames.js';

function parseChallenge() {
  try {
    const q = new URLSearchParams(location.search);
    const m = /^(sort|serve)-(\d+)$/.exec(q.get('challenge') || '');
    const target = parseInt(q.get('target'), 10);
    if (!m || !target) return null;
    history.replaceState(null, '', location.pathname);
    return { kind: m[1], level: Math.min(500, parseInt(m[2], 10)), target };
  } catch {
    return null;
  }
}

export const app = {
  state: null,
  screen: 'home',
  cleanup: null,
  now: () => Date.now(),
  rand: Math.random,

  init() {
    this.state = loadState(localStorage, this.now());
    const s = this.state;
    const prevSeen = s.lastSeen;
    s.sessions++;
    setLang(s.lang);
    setAudioSettings(s.settings);
    refreshMissions(s, this.now());
    refreshEvent(s, this.now());
    const league = refreshLeague(s, this.now());
    refreshSeason(s, this.now());
    this.pendingChallenge = parseChallenge();
    this.root = document.getElementById('app');
    this.go(!s.tutorialDone && s.sort.level === 1 ? 'sort' : 'home');
    this.startupPopups(league, prevSeen);
    setInterval(() => this.save(), 10000);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        s.lastSeen = this.now();
        this.save();
      }
    });
  },

  save() {
    this.state.lastSeen = this.now();
    saveState(localStorage, this.state);
  },

  // ---------- startup: Welcome Back, offline earnings, league result ----------
  startupPopups(league, prevSeen) {
    const s = this.state;
    const now = this.now();
    const queue = [];
    const wb = welcomeBack(prevSeen, now);
    if (wb && s.sessions > 1) {
      queue.push(() => this.rewardModal(t('welcomeBack'), wb.reward, { text: t('welcomeDays', { n: wb.days }) }));
    }
    const inc = dhabaBonuses(s.dhaba).incomePerHour;
    const off = offlineEarnings(s.offline.lastCollect, now, inc);
    if (off.coins >= 10) {
      queue.push(() => this.offlineModal(off));
    } else s.offline.lastCollect = now;
    if (league.lastResult && !league.lastResult.seen) {
      league.lastResult.seen = true;
      if (league.lastResult.promoted) queue.push(() => this.toast(t('promoted')));
    }
    const gift = petGift(s, now, this.rand);
    if (gift) queue.push(() => this.rewardModal(t('totaGift'), gift));
    if (!s.tutorialDone && s.sort.level === 1) queue.push(() => this.ammi(t('tut1')));
    if (this.pendingChallenge) queue.push(() => this.challengeModal(this.pendingChallenge));
    const run = () => {
      const f = queue.shift();
      if (f) {
        this._afterModal = run;
        f();
      } else this._afterModal = null;
    };
    run();
    this.save();
  },

  offlineModal(off) {
    const s = this.state;
    const box = h('div', { class: 'modal-body center' },
      h('h2', {}, t('offlineTitle')),
      h('div', { class: 'big-emoji' }, '🏪💰'),
      h('p', {}, t('offlineEarned', { n: off.coins, h: Math.round(off.hours * 10) / 10 })),
      off.capped ? h('p', { class: 'muted' }, t('offlineCap')) : null,
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => { this.closeModal(); this.collectOffline(off.coins); } }, t('collect')),
        h('button', { class: 'btn btn-ad', onclick: () => this.watchAd(() => { this.closeModal(); this.collectOffline(off.coins * 2); }) }, '▶ ' + t('collect2x')),
      ),
    );
    this.modal(box, { dismissable: false });
  },

  collectOffline(coins) {
    this.state.offline.lastCollect = this.now();
    grant(this.state, { coins });
    sfx.chaching();
    this.refreshHeader();
    this.save();
  },

  // ---------- navigation ----------
  go(screen, params = {}) {
    if (this.cleanup) this.cleanup();
    this.cleanup = null;
    this.screen = screen;
    clear(this.root);
    const header = this.buildHeader();
    const main = h('main', { class: 'screen screen-' + screen });
    this.root.append(header, main);
    const views = { home: renderHome, sort: renderSort, serve: renderServe, dhaba: renderDhaba };
    this.cleanup = views[screen](this, main, params) || null;
    if (canShowBanner(this.state, screen)) this.root.append(h('div', { class: 'banner-ad' }, t('bannerAd')));
    this.save();
  },

  buildHeader() {
    const s = this.state;
    this.headerEl = h('header', { class: 'topbar' },
      h('span', { class: 'pill', title: t('coins') }, '🪙 ', h('b', { id: 'hdr-coins' }, fmt(s.coins))),
      h('span', { class: 'pill', title: t('gems') }, '💎 ', h('b', { id: 'hdr-gems' }, fmt(s.gems))),
      h('span', { class: 'pill', title: t('stars') }, '⭐ ', h('b', { id: 'hdr-stars' }, fmt(s.stars))),
    );
    return this.headerEl;
  },

  refreshHeader() {
    const s = this.state;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = fmt(v); };
    set('hdr-coins', s.coins);
    set('hdr-gems', s.gems);
    set('hdr-stars', s.stars);
  },

  // ---------- modals / toasts ----------
  modal(content, { dismissable = true, cls = '' } = {}) {
    this.closeModal(true);
    const wrap = h('div', { class: 'modal-wrap', onclick: (e) => { if (dismissable && e.target === wrap) this.closeModal(); } },
      h('div', { class: 'modal ' + cls },
        dismissable ? h('button', { class: 'modal-x', 'aria-label': t('close'), onclick: () => this.closeModal() }, '✕') : null,
        content));
    document.body.append(wrap);
    this.modalEl = wrap;
  },

  closeModal(silent = false) {
    if (this.modalEl) {
      this.modalEl.remove();
      this.modalEl = null;
      if (!silent && this._afterModal) {
        const f = this._afterModal;
        setTimeout(f, 50);
      }
    }
  },

  toast(text, ms = 1800) {
    const el = h('div', { class: 'toast' }, text);
    document.body.append(el);
    setTimeout(() => el.classList.add('show'), 10);
    setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
  },

  ammi(text, onClose) {
    const box = h('div', { class: 'modal-body ammi' },
      h('div', { class: 'ammi-face' }, '👵🏽'),
      h('div', { class: 'bubble' }, h('b', {}, 'Ammi: '), text),
      h('button', { class: 'btn', onclick: () => { this.closeModal(); onClose && onClose(); } }, t('ok')));
    this.modal(box, { dismissable: false, cls: 'modal-ammi' });
  },

  /** Grant a reward and show what was received. */
  rewardModal(title, reward, { text = '', onClose, adDouble = false } = {}) {
    const doGrant = (r) => {
      const res = grant(this.state, r, this.rand);
      this.refreshHeader();
      this.save();
      return res;
    };
    const finish = (r) => {
      const res = doGrant(r);
      this.closeModal(true);
      if (res.cards.length) this.cardsModal(res.cards, onClose);
      else {
        onClose && onClose();
        if (this._afterModal) setTimeout(this._afterModal, 50);
      }
      sfx.chaching();
    };
    const doubled = (r) => ({ ...r, coins: (r.coins || 0) * 2, gems: (r.gems || 0) * 2 });
    const box = h('div', { class: 'modal-body center' },
      h('h2', {}, title),
      text ? h('p', {}, text) : null,
      h('div', { class: 'reward-line' }, rewardText(reward)),
      h('div', { class: 'row' },
        h('button', { class: 'btn', onclick: () => finish(reward) }, t('claim')),
        adDouble ? h('button', { class: 'btn btn-ad', onclick: () => this.watchAd(() => finish(doubled(reward))) }, '▶ 2×') : null),
    );
    this.modal(box, { dismissable: false });
  },

  cardsModal(cards, onClose) {
    const box = h('div', { class: 'modal-body center' },
      h('h2', {}, cards.some((c) => !c.duplicate) ? t('newCard') : '🃏'),
      h('div', { class: 'cards-row' }, cards.map((c) => h('div', { class: 'card flip' + (c.card.rare ? ' rare' : '') },
        h('div', { class: 'card-emoji' }, c.card.emoji),
        h('div', {}, itemName(c.card.id)),
        c.duplicate ? h('small', {}, t('dupCard', { n: c.coins })) : null))),
      h('button', { class: 'btn', onclick: () => { this.closeModal(); onClose && onClose(); } }, t('ok')));
    this.modal(box, { dismissable: false });
    sfx.perfect();
  },

  // ---------- demo ads ----------
  watchAd(onReward) {
    const s = this.state;
    if (!useRewarded(s, this.now())) {
      this.toast(t('adLimit'));
      return;
    }
    const prev = this.modalEl;
    if (prev) prev.style.display = 'none';
    let n = 3;
    const label = h('div', {}, t('adWatching') + ' ' + n);
    const ov = h('div', { class: 'ad-overlay' }, h('div', { class: 'big-emoji' }, '📺'), label);
    document.body.append(ov);
    const iv = setInterval(() => {
      n--;
      label.textContent = t('adWatching') + ' ' + n;
      if (n <= 0) {
        clearInterval(iv);
        ov.remove();
        if (prev) prev.style.display = '';
        this.toast(t('adThanks'));
        onReward();
        this.save();
      }
    }, 1000);
  },

  maybeInterstitial(then) {
    const s = this.state;
    if (!canShowInterstitial(s, this.now(), 'levelClear')) return then();
    markInterstitial(s, this.now());
    let n = 3;
    const label = h('div', {}, t('interstitial', { n }));
    const ov = h('div', { class: 'ad-overlay' }, h('div', { class: 'big-emoji' }, '📺'), label);
    document.body.append(ov);
    const iv = setInterval(() => {
      n--;
      label.textContent = t('interstitial', { n });
      if (n <= 0) {
        clearInterval(iv);
        ov.remove();
        then();
      }
    }, 1000);
  },

  radioLine() {
    const lines = radioLines().slice();
    const th = currentTheme(this.now());
    lines.push(`${th.emoji} ${t('event')}: ${t('ev_' + th.id)}`);
    return lines;
  },

  // ---------- level results ----------
  /**
   * kind: 'sort' | 'serve' | 'daily'
   * res: { win, stars, coins, score?, perfects?, served?, regularsServed?: [ids], nearMiss?, level }
   */
  onLevelResult(kind, res) {
    const s = this.state;
    const now = this.now();
    const track = kind === 'daily' ? s.sort : s[kind];
    if (!res.win) {
      track.fails = (track.fails || 0) + 1;
      sfx.fail();
      this.resultModal(kind, res);
      this.save();
      return;
    }
    sfx.win();
    const prevBest = track.best[res.level] || 0;
    const newStars = kind === 'daily' ? 0 : Math.max(0, res.stars - prevBest);
    if (kind !== 'daily') track.best[res.level] = Math.max(prevBest, res.stars);
    // Stars only count the improvement → replaying for 3★ is worth it, farming is not.
    grant(s, { stars: newStars, coins: res.coins });
    addSeasonXp(s, now, kind === 'serve' ? 30 + res.stars * 10 : kind === 'daily' ? 40 : 20 + res.stars * 5);
    if (kind === 'serve') {
      s.stats.shiftWins++;
      s.minigame.pending = (s.minigame.pending || 0) + 1;
      trackMission(s, 'shiftWin');
      s.league.score += res.score;
      addEventPoints(s, now, res.score);
      res.beatPct = beatPercent(s, now);
    } else {
      s.stats.sortWins++;
      trackMission(s, 'sortWin');
      addEventPoints(s, now, 40 + res.stars * 20);
    }
    if (kind === 'daily') {
      s.dailyChallenge = { day: s.missions.dayKey, done: true };
      trackMission(s, 'dailyChallenge');
    } else if (res.level === track.level) {
      track.level++;
      track.fails = 0;
      s.levelsCleared++;
    }
    const extras = [];
    if (kind !== 'daily' && res.level === track.level - 1 && chestDue(s.levelsCleared)) extras.push('chest');
    if (kind === 'serve' && s.minigame.pending >= 3) {
      s.minigame.pending = 0;
      extras.push('minigame');
    }
    if (res.stars === 3 || res.boss) {
      const treat = addPost(s, now, kind === 'serve' ? 'rush' : 'sort', { level: res.level });
      if (treat) extras.push(['treat', treat]);
    }
    res.newStars = newStars;
    this.refreshHeader();
    res.extras = extras;
    this.resultModal(kind, res);
    this.save();
  },

  resultModal(kind, res) {
    const s = this.state;
    const nextScreen = kind === 'serve' ? 'serve' : 'sort';
    const starsRow = h('div', { class: 'stars-row' }, [1, 2, 3].map((i) => h('span', { class: 'star' + (i <= res.stars ? ' on' : '') }, '★')));
    const afterClose = (go) => {
      this.closeModal(true);
      const steps = [];
      for (const ex of res.extras || []) {
        if (ex === 'minigame') steps.push((next) => openMinigamePicker(this, next));
        else if (ex === 'chest') steps.push((next) => this.rewardModal(t('chest'), { coins: 100, boosters: { [['hint', 'undo', 'freeze', 'kettle'][Math.floor(this.rand() * 4)]]: 1 }, card: true }, { text: t('chestEvery5'), onClose: next }));
        else if (ex[0] === 'treat') steps.push((next) => this.rewardModal('🎉 ' + t('followers', { n: ex[1].treat }), ex[1].reward, { text: t('streetside'), onClose: next }));
      }
      for (const st of res.stories || []) steps.push((next) => this.storyModal(st, next));
      const tut = this.tutorialAfter(kind);
      const run = () => {
        const f = steps.shift();
        if (f) f(run);
        else if (tut) tut();
        else this.maybeInterstitial(go);
      };
      run();
    };
    const btns = [];
    if (res.win) {
      btns.push(h('button', { class: 'btn btn-big', onclick: () => afterClose(() => this.go(kind === 'daily' ? 'home' : nextScreen)) }, kind === 'daily' ? t('ok') : t('next')));
      if (res.coins > 0) btns.push(h('button', { class: 'btn btn-ad', onclick: (e) => { e.target.disabled = true; this.watchAd(() => { grant(s, { coins: res.coins }); this.refreshHeader(); sfx.chaching(); e.target.textContent = '✓ 2×'; }); } }, '▶ 2× 🪙'));
      btns.push(h('button', { class: 'btn btn-ghost', onclick: () => shareLevelCard(this, kind, res) }, '📤 ' + t('share')));
    } else {
      btns.push(h('button', { class: 'btn btn-big', onclick: () => { this.closeModal(true); this.go(nextScreen === 'sort' && kind === 'daily' ? 'sort' : nextScreen, kind === 'daily' ? { daily: true } : {}); } }, '🔄 ' + t('retry')));
      btns.push(h('button', { class: 'btn btn-ghost', onclick: () => shareLevelCard(this, kind, res, true) }, '😅 ' + t('shareFail')));
      btns.push(h('button', { class: 'btn btn-ghost', onclick: () => { this.closeModal(true); this.go('home'); } }, t('back')));
    }
    const title = res.win ? (kind === 'serve' ? t('shiftWin') : t('sortWin')) : t('shiftFail');
    const box = h('div', { class: 'modal-body center result' },
      h('h2', {}, title),
      starsRow,
      kind === 'serve' ? h('div', { class: 'score' }, '🪙 ' + res.score) : null,
      res.win ? h('div', { class: 'reward-line' }, rewardText({ coins: res.coins, stars: res.newStars })) : null,
      !res.win && res.nearMiss ? h('p', { class: 'near-miss' }, t('nearMiss', { n: res.nearMiss.customersShort, x: (res.stars || 0) + 1 })) : null,
      res.win && kind === 'serve' ? h('p', { class: 'muted small' }, t('beatPct', { n: res.beatPct })) : null,
      h('div', { class: 'col' }, btns),
    );
    this.modal(box, { dismissable: false });
  },

  storyModal(st, next) {
    const r = regText(st.id);
    const box = h('div', { class: 'modal-body center' },
      h('h3', {}, t('newStory')),
      h('div', { class: 'big-emoji' }, st.emoji),
      h('b', {}, r.name), h('div', { class: 'muted' }, r.role),
      h('p', { class: 'bubble' }, '“' + r.beats[st.beat] + '”'),
      h('button', { class: 'btn', onclick: () => { this.closeModal(true); next(); } }, t('ok')));
    this.modal(box, { dismissable: false });
  },

  /** First-session loop: sort → serve → upgrade, no meta hidden behind tutorial walls. */
  tutorialAfter(kind) {
    const s = this.state;
    if (s.tutorialDone) return null;
    if (kind === 'sort' && s.serve.level === 1) return () => this.ammi(t('tut2'), () => this.go('serve'));
    if (kind === 'serve' && Object.keys(s.dhaba.tiers).length === 0) return () => this.ammi(t('tut3'), () => this.go('dhaba', { tutorial: true }));
    return null;
  },

  recordRegularServe(regId) {
    const beat = serveRegular(this.state, regId);
    return beat;
  },

  // ---------- Friend Challenge (deep link: ?challenge=sort-12&target=30) ----------
  challengeModal(ch) {
    const text = ch.kind === 'sort' ? t('challengeSort', { l: ch.level, t: ch.target }) : t('challengeServe', { l: ch.level, t: ch.target });
    const box = h('div', { class: 'modal-body center' },
      h('h2', {}, '🤝 ' + t('challenge')),
      h('div', { class: 'big-emoji' }, ch.kind === 'sort' ? '🧪' : '☕'),
      h('p', {}, text),
      h('div', { class: 'col' },
        h('button', { class: 'btn btn-big', onclick: () => { this.closeModal(true); this._afterModal = null; this.go(ch.kind, { challenge: ch }); } }, t('play')),
        h('button', { class: 'btn btn-ghost', onclick: () => this.closeModal() }, t('close'))));
    this.modal(box, { dismissable: false });
  },

  onChallengeResult(ch, value) {
    const s = this.state;
    const won = ch.kind === 'sort' ? value <= ch.target : value >= ch.target;
    const id = `${ch.kind}-${ch.level}-${ch.target}`;
    const first = won && !s.challenges.beaten.includes(id);
    if (first) s.challenges.beaten.push(id);
    won ? sfx.win() : sfx.fail();
    const mine = { kind: ch.kind, level: ch.level, target: value };
    const box = h('div', { class: 'modal-body center' },
      h('h2', {}, won ? t('challengeWin') : t('challengeLose')),
      h('p', {}, (ch.kind === 'sort' ? t('moves', { n: value }) : '🪙 ' + value) + '  vs  ' + ch.target),
      h('div', { class: 'col' },
        first ? h('button', { class: 'btn btn-big', onclick: () => this.rewardModal(t('challengeWin'), { coins: 150, gems: 5 }, { onClose: () => this.go('home') }) }, t('claim')) : null,
        !won ? h('button', { class: 'btn btn-big', onclick: () => { this.closeModal(true); this.go(ch.kind, { challenge: ch }); } }, '🔄 ' + t('retry')) : null,
        h('button', { class: 'btn btn-ghost', onclick: () => shareLevelCard(this, ch.kind, { level: ch.level, stars: won ? 3 : 1, score: ch.kind === 'serve' ? value : 0 }, false, mine) }, '📤 ' + t('challengeShare')),
        h('button', { class: 'btn btn-ghost', onclick: () => { this.closeModal(true); this.go('home'); } }, t('back'))));
    this.modal(box, { dismissable: false });
    this.save();
  },

  calendarBadge() {
    return calendarStatus(this.state, this.now()).canClaim;
  },

  starterOffer() {
    return starterOffer(this.state, this.now());
  },

  rewardedLeft() {
    return rewardedLeft(this.state, this.now());
  },

  zoneName(i) {
    return t('zone_' + ZONES[i].id);
  },
};
