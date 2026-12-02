// Serve Rush screen — 90–150 sec shift, patience bars, Perfect Pour, combo ×2.
import { h, clear } from './dom.js';
import { t, regText, itemName } from './i18n.js';
import { sfx } from './audio.js';
import * as V from '../core/serveEngine.js';
import { CHAI_COLORS, colorOf } from '../core/sortEngine.js';
import { dhabaBonuses } from '../core/meta.js';
import { unlockedRegulars, collectionTipBonus } from '../core/collection.js';
import { trackMission } from '../core/daily.js';
import { serveHelperActive, AUTO_SERVE_EVERY } from '../core/pets.js';

const FACES = ['👨🏽', '👩🏽', '🧔🏽', '👳🏽‍♂️', '🧕🏽', '👴🏽', '👵🏽', '👨🏽‍🦱', '👦🏽', '👧🏽'];

export function renderServe(app, main, params = {}) {
  const st = app.state;
  const track = st.serve;
  const challenge = params.challenge || null;
  const level = challenge ? challenge.level : track.level;
  const pity = !challenge && track.fails >= 3;
  const menuCount = Math.min(CHAI_COLORS.length, 2 + Math.floor(level / 3));
  const menu = CHAI_COLORS.slice(0, menuCount).map((c) => c.id);
  const cfg = V.serveShiftConfig(level, { pity, menu });
  const bonus = dhabaBonuses(st.dhaba);
  const tipBonus = bonus.tipBonus + collectionTipBonus(st);
  const regs = unlockedRegulars(level);
  const nextCustomer = V.customerFactory(cfg, regs.map((r) => r.id));

  let timeLeft = cfg.duration;
  let spawnIn = 0.6;
  let seats = new Array(cfg.seats).fill(null);
  let selectedSeat = -1;
  let chai = null;
  let fill = 0;
  let pouring = false;
  let combo = { streak: 0, multiplier: 1 };
  let score = 0;
  let perfects = 0;
  let served = 0;
  let lost = 0;
  let freezeLeft = 0;
  let timeBoostUsed = false;
  let revived = false;
  let running = true;
  let ended = false;
  let raf = 0;
  let last = performance.now();
  const stories = [];
  const helper = serveHelperActive(st, app.now());
  let helperIn = AUTO_SERVE_EVERY;

  // ---------- DOM ----------
  const timerText = h('b', { class: 'timer' });
  const timeBar = h('div', { class: 'timebar-fill' });
  const scoreEl = h('div', { class: 'score' });
  const comboEl = h('div', { class: 'combo' });
  const seatsEl = h('div', { class: 'seats' });
  const chaiRow = h('div', { class: 'chai-row' });
  const glassFill = h('div', { class: 'glass-fill' });
  const band = h('div', { class: 'band' });
  const goodBand = h('div', { class: 'band good' });
  const glass = h('div', { class: 'glass' }, goodBand, band, glassFill);
  const hintEl = h('div', { class: 'serve-hint' });
  const pourBtn = h('button', { class: 'pour-btn' }, t('pourHold'));
  const floatLayer = h('div', { class: 'float-layer' });
  const boosterRow = h('div', { class: 'booster-bar small' });

  const tag = cfg.boss ? h('span', { class: 'badge boss' }, t('wedding')) : cfg.vip ? h('span', { class: 'badge hard' }, t('vip')) : cfg.recovery ? h('span', { class: 'badge easy' }, t('recovery')) : null;
  main.append(
    h('div', { class: 'game-top' },
      h('button', { class: 'btn-icon', onclick: () => app.go('home'), 'aria-label': t('back') }, '←'),
      h('div', { class: 'game-title' }, h('b', {}, (challenge ? '🤝 ' : '☕ ') + t('shift', { n: level }) + (challenge ? ' ≥' + challenge.target : '')), tag),
      timerText),
    h('div', { class: 'timebar' }, timeBar),
    h('div', { class: 'serve-hud' }, scoreEl, comboEl),
    seatsEl,
    h('div', { class: 'counter' },
      h('div', { class: 'counter-left' }, chaiRow, hintEl, boosterRow),
      h('div', { class: 'counter-right' }, glass, pourBtn)),
    floatLayer,
  );

  menu.forEach((id) => {
    const c = colorOf(id);
    chaiRow.append(h('button', { class: 'chai-btn', 'data-id': id, style: { '--c': c.color }, onclick: () => { chai = id; sfx.tap(); updateCounter(); } }, h('span', { class: 'chai-dot' }), h('small', {}, itemName(c.key))));
  });

  function renderBoosters() {
    clear(boosterRow);
    boosterRow.append(
      h('button', { class: 'booster', disabled: freezeLeft > 0, onclick: () => { if (useB('freeze')) { freezeLeft = 8; floatText('🧊 ' + t('freeze')); renderBoosters(); } } }, '🧊', h('small', {}, t('freeze')), h('i', { class: 'count' }, st.boosters.freeze)),
      h('button', { class: 'booster', disabled: timeBoostUsed, onclick: () => { if (useB('time30')) { timeBoostUsed = true; timeLeft += 30; floatText('+30s'); renderBoosters(); } } }, '⏱️', h('small', {}, t('time30')), h('i', { class: 'count' }, st.boosters.time30)),
    );
  }
  function useB(k) {
    if ((st.boosters[k] || 0) <= 0) { app.toast('🛒 ' + t('shop')); return false; }
    st.boosters[k]--;
    app.save();
    return true;
  }

  // ---------- customers ----------
  function spawn() {
    const free = seats.findIndex((x) => !x);
    if (free === -1) return;
    const c = nextCustomer();
    c.patience += bonus.patienceBonus;
    c.left = c.patience;
    c.pours = 0;
    c.spilled = false;
    c.face = c.regular ? regs.find((r) => r.id === c.regular).emoji : FACES[c.faceSeed % FACES.length];
    seats[free] = c;
    if (selectedSeat === -1) selectedSeat = free;
    renderSeats();
  }

  function renderSeats() {
    clear(seatsEl);
    seats.forEach((c, i) => {
      if (!c) {
        seatsEl.append(h('div', { class: 'seat empty' }, h('span', {}, '🪑')));
        return;
      }
      const col = colorOf(c.chai);
      const name = c.regular ? regText(c.regular).name : '';
      const el = h('button', { class: 'seat' + (i === selectedSeat ? ' selected' : '') + (c.vip ? ' vip' : '') + (c.baraat ? ' baraat' : ''), onclick: () => { selectedSeat = i; sfx.tap(); renderSeats(); updateCounter(); } },
        h('div', { class: 'face' }, c.baraat ? '💍' + c.face : c.vip ? '👑' + c.face : c.face),
        name ? h('div', { class: 'reg-name' }, name) : null,
        h('div', { class: 'order' },
          h('span', { class: 'chai-dot', style: { background: col.color } }),
          h('span', {}, (c.qty > 1 ? `${c.qty - c.pours}× ` : '') + t('sweet_' + c.sweetness))),
        h('div', { class: 'patience' }, h('div', { class: 'patience-fill', 'data-seat': i })),
      );
      seatsEl.append(el);
    });
    updatePatienceBars();
  }

  function updatePatienceBars() {
    seats.forEach((c, i) => {
      if (!c) return;
      const bar = seatsEl.querySelector(`[data-seat="${i}"]`);
      if (!bar) return;
      const p = Math.max(0, c.left / c.patience);
      bar.style.width = p * 100 + '%';
      bar.classList.toggle('red', p < 0.25);
      bar.classList.toggle('frozen', freezeLeft > 0);
    });
  }

  function updateCounter() {
    chaiRow.querySelectorAll('.chai-btn').forEach((b) => b.classList.toggle('active', b.dataset.id === chai));
    const c = seats[selectedSeat];
    if (c) {
      const tg = V.POUR_TARGETS[c.sweetness];
      band.style.bottom = tg.perfect[0] + '%';
      band.style.height = tg.perfect[1] - tg.perfect[0] + '%';
      goodBand.style.bottom = tg.good[0] + '%';
      goodBand.style.height = tg.good[1] - tg.good[0] + '%';
      glass.classList.remove('off');
      hintEl.textContent = chai ? '' : t('pickChai');
    } else {
      glass.classList.add('off');
      hintEl.textContent = t('pickCustomer');
    }
    glassFill.style.height = Math.min(100, fill) + '%';
    glassFill.style.background = chai ? colorOf(chai).color : '#ccc';
  }

  function floatText(text, cls = '') {
    const el = h('div', { class: 'float ' + cls }, text);
    floatLayer.append(el);
    setTimeout(() => el.remove(), 1100);
  }

  // ---------- pour ----------
  function startPour(e) {
    e.preventDefault();
    if (ended || pouring) return;
    if (!seats[selectedSeat]) {
      const i = seats.reduce((best, c, idx) => (c && (best === -1 || c.left < seats[best].left) ? idx : best), -1);
      if (i === -1) return;
      selectedSeat = i;
      renderSeats();
    }
    if (!chai) {
      floatText(t('pickChai'));
      return;
    }
    pouring = true;
    fill = 0;
    sfx.pour(0.8);
    pourBtn.classList.add('down');
  }

  function endPour() {
    if (!pouring) return;
    pouring = false;
    pourBtn.classList.remove('down');
    const c = seats[selectedSeat];
    if (!c) return;
    serve(c, V.gradePour(fill, c.sweetness));
    setTimeout(() => { fill = 0; updateCounter(); }, 250);
  }

  function spill() {
    pouring = false;
    pourBtn.classList.remove('down');
    const c = seats[selectedSeat];
    if (c) c.spilled = true;
    combo = { streak: 0, multiplier: 1 };
    sfx.spill();
    floatText(t('spill'), 'bad');
    fill = 0;
    updateCounter();
    renderCombo();
  }

  function serve(c, grade) {
    const rightChai = chai === c.chai;
    if (!rightChai) {
      sfx.wrong();
      floatText(t('wrongChai'), 'bad');
      combo = { streak: 0, multiplier: 1 };
      score += V.serveCoins({ grade, rightChai: false });
      leave(c, false);
      renderCombo();
      return;
    }
    if (grade === 'perfect' && c.spilled) grade = 'good'; // perfect = first try
    combo = V.nextCombo(combo, grade);
    const coins = V.serveCoins({ grade, rightChai, patienceLeft: c.left / c.patience, multiplier: combo.multiplier, vip: c.vip || c.baraat, regular: !!c.regular, tipBonus });
    score += coins;
    served++;
    st.stats.served++;
    trackMission(st, 'serve');
    if (grade === 'perfect') {
      perfects++;
      st.stats.perfect++;
      trackMission(st, 'perfect');
      sfx.perfect();
      floatText(t('perfect') + ' +' + coins, 'good');
      if (combo.streak === 3) { floatText(t('combo'), 'combo'); sfx.steam(); }
    } else {
      sfx.clink();
      floatText(t(grade) + ' +' + coins);
    }
    sfx.chaching();
    c.pours++;
    if (c.pours >= c.qty) {
      if (c.regular) {
        const beat = app.recordRegularServe(c.regular);
        if (beat >= 0) stories.push({ id: c.regular, beat, emoji: c.face });
      }
      leave(c, true);
    } else renderSeats();
    renderCombo();
  }

  function leave(c, happy) {
    const i = seats.indexOf(c);
    if (i >= 0) seats[i] = null;
    if (!happy) lost++;
    if (selectedSeat === i) selectedSeat = seats.findIndex((x) => x);
    renderSeats();
    updateCounter();
  }

  function renderCombo() {
    clear(comboEl);
    for (let k = 0; k < 3; k++) comboEl.append(h('span', { class: 'pip' + (k < Math.min(3, combo.streak) ? ' on' : '') }));
    if (combo.multiplier > 1) comboEl.append(h('b', { class: 'x2' }, '×2'));
    scoreEl.textContent = '🪙 ' + score + '  /  ' + cfg.targets[2];
  }

  // ---------- loop ----------
  function frame(ts) {
    const dt = Math.min(0.1, (ts - last) / 1000);
    last = ts;
    if (running && !ended && !app.modalEl) {
      timeLeft -= dt;
      if (freezeLeft > 0) freezeLeft -= dt;
      spawnIn -= dt;
      if (spawnIn <= 0) { spawn(); spawnIn = cfg.spawnEvery; }
      if (helper && (helperIn -= dt) <= 0) {
        helperIn = AUTO_SERVE_EVERY;
        const c = seats.filter(Boolean).sort((a, b) => a.left - b.left)[0];
        if (c) {
          const coins = V.serveCoins({ grade: 'good', rightChai: true, patienceLeft: c.left / c.patience, tipBonus });
          score += coins; served++; st.stats.served++; trackMission(st, 'serve');
          floatText(t('billiServed') + ' +' + coins, 'good');
          c.pours = c.qty;
          leave(c, true);
          renderCombo();
        }
      }
      for (const c of seats) {
        if (!c) continue;
        if (freezeLeft <= 0) c.left -= dt;
        if (c.left <= 0) {
          floatText(t('left'), 'bad');
          combo = { streak: 0, multiplier: 1 };
          leave(c, false);
          renderCombo();
        }
      }
      if (pouring) {
        fill += 60 * bonus.pourSpeed * dt;
        if (fill > 100) spill();
        else updateCounter();
      }
      updatePatienceBars();
      timerText.textContent = t('timeLeft', { n: Math.max(0, Math.ceil(timeLeft)) });
      timeBar.style.width = Math.max(0, (timeLeft / cfg.duration) * 100) + '%';
      timeBar.classList.toggle('red', timeLeft < 10);
      if (timeLeft <= 0) endShift();
    }
    raf = requestAnimationFrame(frame);
  }

  function endShift() {
    ended = true;
    pouring = false;
    const stars = V.shiftStars(score, cfg.targets);
    if (stars === 0 && !revived) {
      const nm = V.nearMiss(score, cfg.targets);
      const box = h('div', { class: 'modal-body center' },
        h('h2', {}, '⏰ ' + t('shiftFail')),
        h('p', { class: 'near-miss' }, t('nearMiss', { n: nm.customersShort, x: 1 })),
        h('div', { class: 'col' },
          h('button', { class: 'btn btn-ad btn-big', onclick: () => app.watchAd(() => { app.closeModal(true); revived = true; timeLeft = 30; ended = false; last = performance.now(); }) }, '▶ ' + t('revive')),
          h('button', { class: 'btn btn-ghost', onclick: () => { app.closeModal(true); finish(0); } }, t('shiftFail'))));
      app.modal(box, { dismissable: false });
      return;
    }
    finish(stars);
  }

  function finish(stars) {
    ended = true;
    if (challenge) return app.onChallengeResult(challenge, score);
    app.onLevelResult('serve', {
      win: stars > 0, stars, coins: Math.round(score * 0.25), score, level, perfects, served, boss: cfg.boss,
      nearMiss: V.nearMiss(score, cfg.targets), stories,
    });
  }

  pourBtn.addEventListener('pointerdown', startPour);
  pourBtn.addEventListener('pointerup', endPour);
  pourBtn.addEventListener('pointerleave', endPour);
  pourBtn.addEventListener('pointercancel', endPour);
  const onKey = (e) => { if (e.code === 'Space') { e.type === 'keydown' ? !e.repeat && startPour(e) : endPour(); } };
  window.addEventListener('keydown', onKey);
  window.addEventListener('keyup', onKey);
  const onVis = () => { running = !document.hidden; last = performance.now(); };
  document.addEventListener('visibilitychange', onVis);

  renderBoosters();
  renderCombo();
  renderSeats();
  updateCounter();
  if (pity) setTimeout(() => app.ammi(t('ammiHelpServe'), () => { last = performance.now(); }), 50);
  raf = requestAnimationFrame(frame);

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('keyup', onKey);
    document.removeEventListener('visibilitychange', onVis);
  };
}
