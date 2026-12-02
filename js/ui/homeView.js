import { h } from './dom.js';
import { t } from './i18n.js';
import { sortLevelConfig } from '../core/sortEngine.js';
import { serveShiftConfig } from '../core/serveEngine.js';
import { spinStatus } from '../core/daily.js';
import { currentTheme } from '../core/liveops.js';
import { dhabaScene } from './dhabaView.js';
import * as P from './panels.js';
import { openMinigamePicker } from './minigames.js';
import { seasonTier } from '../core/season.js';
import { dateKey } from '../core/time.js';

export function renderHome(app, main) {
  const s = app.state;
  const now = app.now();
  const sc = sortLevelConfig(s.sort.level);
  const sv = serveShiftConfig(s.serve.level);
  const badge = (cfg) => (cfg.boss ? h('span', { class: 'badge boss' }, cfg.hard !== undefined ? t('boss') : t('wedding')) : cfg.hard ? h('span', { class: 'badge hard' }, t('hard')) : cfg.vip ? h('span', { class: 'badge hard' }, t('vip')) : null);

  const missionsReady = [...s.missions.daily, ...s.missions.weekly].filter((m) => !m.claimed && m.progress >= m.goal).length;
  const spin = spinStatus(s, now);
  const starter = app.starterOffer();
  const theme = currentTheme(now);

  const feat = (emoji, label, onclick, dot) => h('button', { class: 'feat', onclick }, h('span', { class: 'feat-emoji' }, emoji), h('span', {}, label), dot ? h('i', { class: 'dot' }, dot === true ? '' : dot) : null);

  main.append(
    h('div', { class: 'title' }, h('span', {}, '🔥🫖'), h('h1', {}, t('appName'))),
    h('button', { class: 'scene-card', onclick: () => app.go('dhaba') }, dhabaScene(s, s.dhaba.zone, true), h('div', { class: 'scene-label' }, '🏗️ ' + t('dhaba') + ' — ' + app.zoneName(s.dhaba.zone) + (s.stars > 0 ? `  ·  ⭐ ${s.stars}` : ''))),
    h('div', { class: 'play-row' },
      h('button', { class: 'play-card sort', onclick: () => app.go('sort') },
        h('div', { class: 'play-emoji' }, '🧪'), h('b', {}, t('chaiSort')), h('span', {}, t('level', { n: s.sort.level })), badge(sc)),
      h('button', { class: 'play-card serve', onclick: () => app.go('serve') },
        h('div', { class: 'play-emoji' }, '🏃‍♂️☕'), h('b', {}, t('serveRush')), h('span', {}, t('shift', { n: s.serve.level })), badge(sv)),
    ),
    h('div', { class: 'feat-grid' },
      feat('📅', t('daily'), () => P.openDaily(app), app.calendarBadge() || !(s.dailyChallenge.day === s.missions.dayKey && s.dailyChallenge.done)),
      feat('📜', t('missions'), () => P.openMissions(app), missionsReady || null),
      feat('🎡', t('spin'), () => P.openSpin(app), spin.free),
      feat('📖', t('album'), () => P.openAlbum(app)),
      feat('🧑‍🤝‍🧑', t('regulars'), () => P.openRegulars(app)),
      feat('📱', t('streetside'), () => P.openStreetside(app)),
      feat('🏆', t('league'), () => P.openLeague(app)),
      feat(theme.emoji, t('event'), () => P.openEvent(app)),
      feat('🎫', t('seasonPass'), () => P.openSeason(app), (s.season.claimedFree.length < seasonTier(s.season.xp)) || null),
      feat('🥞', t('minigames'), () => playMini(app), s.minigame.day !== dateKey(now)),
      feat('🐾', t('pets'), () => P.openPets(app)),
      feat('🛒', t('shop'), () => P.openShop(app), starter ? '!' : null),
      feat('⚙️', t('settings'), () => P.openSettings(app)),
    ),
    radioTicker(app),
  );
}

function playMini(app) {
  const s = app.state;
  const today = dateKey(app.now());
  const back = () => app.go('home');
  if (s.minigame.day !== today) {
    s.minigame.day = today;
    app.save();
    return openMinigamePicker(app, back);
  }
  app.watchAd(() => openMinigamePicker(app, back));
}

function radioTicker(app) {
  const lines = app.radioLine();
  const span = h('span', { class: 'ticker-text' }, lines.join('   •   '));
  return h('div', { class: 'ticker' }, h('b', {}, '📻 ' + t('radio')), h('div', { class: 'ticker-track' }, span));
}
