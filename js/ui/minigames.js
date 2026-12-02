// 30-sec mini-games between shifts. Rewards go into the main game (boosters/coins).
import { h, clear } from './dom.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';

const DURATION = 30;

export function minigameReward(score) {
  if (score >= 10) return { coins: 120, boosters: { hint: 1, freeze: 1 } };
  if (score >= 5) return { coins: 80, boosters: { undo: 1 } };
  return { coins: 30 };
}

export function openMinigamePicker(app, onDone) {
  const box = h('div', { class: 'modal-body center' },
    h('h2', {}, '🥞 ' + t('minigames')),
    h('p', { class: 'muted' }, t('minigamesDesc')),
    h('div', { class: 'col' },
      h('button', { class: 'btn btn-big', onclick: () => parathaFlip(app, onDone) }, '🫓 ' + t('parathaFlip')),
      h('button', { class: 'btn btn-big btn-ad', onclick: () => kettleTap(app, onDone) }, '🫖 ' + t('kettleTap'))));
  app.modal(box, { dismissable: !onDone });
}

function frameShell(app, title, help) {
  const timer = h('b', {}, DURATION + 's');
  const scoreEl = h('b', {}, '0');
  const stage = h('div', { class: 'mini-stage' });
  const box = h('div', { class: 'modal-body center mini' },
    h('h2', {}, title),
    h('p', { class: 'muted small' }, help),
    h('div', { class: 'serve-hud' }, h('span', {}, '⏱️ ', timer), h('span', {}, '⭐ ', scoreEl)),
    stage);
  app.modal(box, { dismissable: false, cls: 'modal-mini' });
  return { timer, scoreEl, stage };
}

function finish(app, score, onDone) {
  const reward = minigameReward(score);
  app.rewardModal(t('miniDone', { n: score }), reward, { onClose: onDone });
}

// ---- Paratha Flip: tap when it turns golden ----
function parathaFlip(app, onDone) {
  const { timer, scoreEl, stage } = frameShell(app, '🫓 ' + t('parathaFlip'), t('parathaHelp'));
  const tawa = h('div', { class: 'tawa' });
  const paratha = h('div', { class: 'paratha' });
  const meter = h('div', { class: 'heat' }, h('div', { class: 'heat-zone' }), h('div', { class: 'heat-fill' }));
  const btn = h('button', { class: 'btn btn-big' }, t('flip'));
  const msg = h('div', { class: 'mini-msg' });
  tawa.append(paratha);
  stage.append(tawa, meter, msg, btn);
  let heat = 0;
  let speed = 38;
  let score = 0;
  let left = DURATION;
  let last = performance.now();
  let raf;
  const fill = meter.querySelector('.heat-fill');
  const tick = (ts) => {
    const dt = Math.min(0.1, (ts - last) / 1000);
    last = ts;
    left -= dt;
    heat += speed * dt;
    if (heat >= 100) {
      heat = 0;
      msg.textContent = t('burnt');
      sfx.fail();
    }
    const c = heat < 60 ? `hsl(45, 70%, ${92 - heat * 0.4}%)` : heat <= 80 ? 'hsl(38, 85%, 55%)' : `hsl(25, 60%, ${45 - (heat - 80)}%)`;
    paratha.style.background = c;
    fill.style.width = heat + '%';
    timer.textContent = Math.max(0, Math.ceil(left)) + 's';
    if (left <= 0) {
      cancelAnimationFrame(raf);
      app.closeModal(true);
      return finish(app, score, onDone);
    }
    raf = requestAnimationFrame(tick);
  };
  btn.onclick = () => {
    if (heat >= 60 && heat <= 80) {
      score++;
      speed = Math.min(80, speed + 3);
      msg.textContent = t('perfect');
      sfx.perfect();
    } else {
      msg.textContent = heat < 60 ? t('raw') : t('burnt');
      sfx.wrong();
    }
    scoreEl.textContent = score;
    paratha.classList.remove('flipping');
    void paratha.offsetWidth;
    paratha.classList.add('flipping');
    heat = 0;
  };
  raf = requestAnimationFrame(tick);
}

// ---- Kettle Tap: tap kettles before they boil over ----
function kettleTap(app, onDone) {
  const { timer, scoreEl, stage } = frameShell(app, '🫖 ' + t('kettleTap'), t('kettleHelp'));
  const grid = h('div', { class: 'kettle-grid' });
  stage.append(grid);
  const kettles = Array.from({ length: 9 }, (_, i) => {
    const bar = h('div', { class: 'boil-fill' });
    const el = h('button', { class: 'kettle' }, h('span', {}, '🫖'), h('div', { class: 'boil' }, bar));
    const k = { el, bar, boil: -1 };
    el.onclick = () => {
      if (k.boil < 0) return;
      k.boil = -1;
      el.classList.remove('hot');
      score++;
      scoreEl.textContent = score;
      sfx.pop();
    };
    grid.append(el);
    return k;
  });
  let score = 0;
  let left = DURATION;
  let spawn = 0.5;
  let last = performance.now();
  let raf;
  const tick = (ts) => {
    const dt = Math.min(0.1, (ts - last) / 1000);
    last = ts;
    left -= dt;
    spawn -= dt;
    if (spawn <= 0) {
      const idle = kettles.filter((k) => k.boil < 0);
      if (idle.length) {
        const k = idle[Math.floor(Math.random() * idle.length)];
        k.boil = 0;
        k.el.classList.add('hot');
      }
      spawn = Math.max(0.35, 1.1 - (DURATION - left) * 0.025);
    }
    for (const k of kettles) {
      if (k.boil < 0) { k.bar.style.width = '0%'; continue; }
      k.boil += dt / 1.8;
      k.bar.style.width = Math.min(100, k.boil * 100) + '%';
      if (k.boil >= 1) {
        k.boil = -1;
        k.el.classList.remove('hot');
        k.el.classList.add('spilt');
        setTimeout(() => k.el.classList.remove('spilt'), 400);
        score = Math.max(0, score - 1);
        scoreEl.textContent = score;
        sfx.spill();
      }
    }
    timer.textContent = Math.max(0, Math.ceil(left)) + 's';
    if (left <= 0) {
      cancelAnimationFrame(raf);
      app.closeModal(true);
      return finish(app, Math.round(score / 2), onDone);
    }
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
}

export function clearStage(el) {
  clear(el);
}
