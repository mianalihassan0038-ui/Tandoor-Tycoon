// Chai Sort screen — relax puzzle, no timer, no lives, no energy.
import { h, clear } from './dom.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';
import * as S from '../core/sortEngine.js';
import { dateKey } from '../core/time.js';
import { mulberry32, shuffle } from '../core/rng.js';

export function renderSort(app, main, params = {}) {
  const st = app.state;
  const challenge = params.challenge || null;
  const daily = !!params.daily || !!challenge; // challenge & daily never touch level progress
  const track = st.sort;
  let pity = !daily && track.fails >= 3;
  let lvl = challenge ? S.buildSortLevel(challenge.level) : params.daily ? S.buildDailyChallenge(dateKey(app.now())) : S.buildSortLevel(track.level, { pity });
  let tubes = lvl.tubes.slice();
  let history = [];
  let replay = [];
  let selected = -1;
  let moves = 0;
  let boostersUsed = 0;
  let extraUsed = false;
  let stuckCounted = false;
  let checkTimer = null;
  let done = false;

  const status = h('div', { class: 'sort-status' });
  const board = h('div', { class: 'board' });
  const banner = h('div', { class: 'banner hidden' });
  const bar = h('div', { class: 'booster-bar' });

  const label = challenge ? '🤝 ' + t('level', { n: challenge.level }) + ' ≤' + challenge.target : daily ? '📅 ' + t('dailyChallenge') : t('level', { n: track.level });
  const tag = lvl.boss ? h('span', { class: 'badge boss' }, t('boss')) : lvl.hard ? h('span', { class: 'badge hard' }, t('hard')) : lvl.recovery ? h('span', { class: 'badge easy' }, t('recovery')) : null;
  main.append(
    h('div', { class: 'game-top' },
      h('button', { class: 'btn-icon', onclick: () => app.go('home'), 'aria-label': t('back') }, '←'),
      h('div', { class: 'game-title' }, h('b', {}, (challenge ? '' : '🧪 ') + label), tag),
      status),
    board, banner, bar);

  function render() {
    status.textContent = t('moves', { n: moves });
    clear(board);
    const cols = tubes.length > 7 ? Math.ceil(tubes.length / 2) : tubes.length;
    board.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    tubes.forEach((tube, i) => {
      const complete = S.isComplete(tube, lvl.capacity);
      const el = h('button', { class: 'tube' + (i === selected ? ' selected' : '') + (complete ? ' complete' : ''), 'data-i': i, onclick: () => tap(i), 'aria-label': 'glass ' + (i + 1) });
      for (let k = 0; k < lvl.capacity; k++) {
        const c = tube[k];
        el.append(h('div', { class: 'seg' + (c ? '' : ' empty'), style: c ? { background: S.colorOf(c).color } : {} }));
      }
      if (complete) el.append(h('div', { class: 'steam' }, '♨'));
      board.append(el);
    });
    renderBar();
  }

  function renderBar() {
    clear(bar);
    const b = (key, icon, fn, count, disabled) => h('button', { class: 'booster', onclick: fn, disabled: disabled || false }, h('span', { class: 'b-icon' }, icon), h('small', {}, t(key)), count !== null ? h('i', { class: 'count' }, count) : null);
    bar.append(
      b('undo', '↩️', undo, st.boosters.undo, !history.length),
      b('hint', '💡', hint, st.boosters.hint),
      b('extraKettle', '🫖', extraKettle, st.boosters.kettle, extraUsed),
      b('shuffle', '🔀', doShuffle, st.boosters.shuffle),
      b('restart', '🔄', restart, null),
    );
  }

  function tap(i) {
    if (done) return;
    sfx.tap();
    if (selected === -1) {
      if (!tubes[i].length || S.isComplete(tubes[i], lvl.capacity)) return;
      selected = i;
      render();
      return;
    }
    if (selected === i) {
      selected = -1;
      render();
      return;
    }
    const r = S.pour(tubes, selected, i, lvl.capacity);
    if (!r) {
      // switch selection to the newly tapped tube if it has chai
      selected = tubes[i].length ? i : -1;
      sfx.wrong();
      render();
      return;
    }
    history.push(tubes);
    replay.push([selected, i]);
    tubes = r.tubes;
    moves++;
    const to = i;
    selected = -1;
    sfx.pour(0.2 + r.moved * 0.08);
    render();
    const el = board.querySelector(`[data-i="${to}"]`);
    if (el) el.classList.add('pour-in');
    if (S.isComplete(tubes[to], lvl.capacity)) setTimeout(() => sfx.pop(), 180);
    afterMove();
  }

  function afterMove() {
    hideBanner();
    if (S.isSolved(tubes, lvl.capacity)) return win();
    clearTimeout(checkTimer);
    if (!S.hasAnyMove(tubes, lvl.capacity)) return stuck(t('noMoves'));
    checkTimer = setTimeout(() => {
      const r = S.solve(tubes, { cap: lvl.capacity, limit: 25000 });
      if (r.solvable === false) stuck(t('deadEnd'));
    }, 120);
  }

  function stuck(text) {
    banner.textContent = text;
    banner.append(h('button', { class: 'btn small', onclick: restart }, '🔄 ' + t('restart')));
    banner.classList.remove('hidden');
    if (!stuckCounted && !daily) {
      stuckCounted = true;
      countFail();
    }
  }

  function hideBanner() {
    banner.classList.add('hidden');
    clear(banner);
  }

  function countFail() {
    track.fails = (track.fails || 0) + 1;
    if (track.fails === 2) {
      st.boosters.hint++;
      app.ammi(t('ammiHelp2'));
    }
    app.save();
  }

  function useBooster(key) {
    if ((st.boosters[key] || 0) <= 0) {
      app.toast('🛒 ' + t('shop'));
      return false;
    }
    st.boosters[key]--;
    boostersUsed++;
    app.save();
    return true;
  }

  function undo() {
    if (!history.length || !useBooster('undo')) return;
    tubes = history.pop();
    replay.pop();
    moves++;
    selected = -1;
    stuckCounted = false;
    hideBanner();
    render();
  }

  function hint() {
    const r = S.solve(tubes, { cap: lvl.capacity, limit: 80000 });
    if (r.solvable === false) return stuck(t('deadEnd'));
    if (!r.solvable || !r.moves.length) return;
    if (!useBooster('hint')) return;
    render();
    const [a, b] = r.moves[0];
    board.querySelector(`[data-i="${a}"]`)?.classList.add('hint-from');
    board.querySelector(`[data-i="${b}"]`)?.classList.add('hint-to');
  }

  function extraKettle() {
    if (extraUsed || !useBooster('kettle')) return;
    extraUsed = true;
    tubes = [...tubes, ''];
    stuckCounted = false;
    hideBanner();
    render();
  }

  function doShuffle() {
    const done = tubes.map((tb) => S.isComplete(tb, lvl.capacity));
    const balls = tubes.flatMap((tb, i) => (done[i] ? [] : tb.split('')));
    const open = tubes.map((_, i) => i).filter((i) => !done[i]);
    const rand = mulberry32((moves + 1) * 7777 + balls.length);
    for (let attempt = 0; attempt < 30; attempt++) {
      shuffle(balls, rand);
      const next = tubes.slice();
      let k = 0;
      const fullTubes = Math.floor(balls.length / lvl.capacity);
      open.forEach((ti, idx) => {
        const n = idx < fullTubes ? lvl.capacity : idx === fullTubes ? balls.length % lvl.capacity : 0;
        next[ti] = balls.slice(k, k + n).join('');
        k += n;
      });
      if (S.solve(next, { cap: lvl.capacity, limit: 40000 }).solvable) {
        if (!useBooster('shuffle')) return;
        history.push(tubes);
        tubes = next;
        stuckCounted = false;
        hideBanner();
        sfx.pour(0.6);
        render();
        return;
      }
    }
    app.toast(t('deadEnd'));
  }

  function restart() {
    if (moves > 0 && !stuckCounted && !daily) countFail();
    if (!daily && track.fails >= 3 && !pity) {
      pity = true;
      lvl = S.buildSortLevel(track.level, { pity: true });
      app.ammi(t('ammiHelp3'));
    }
    tubes = lvl.tubes.slice();
    history = [];
    replay = [];
    moves = 0;
    boostersUsed = 0;
    extraUsed = false;
    stuckCounted = false;
    selected = -1;
    hideBanner();
    render();
  }

  function win() {
    done = true;
    const stars = S.sortStars({ moves, par: lvl.par, boostersUsed });
    const coins = daily ? 60 : 15 + stars * 5 + Math.floor(track.level / 2);
    app.lastSortReplay = { tubes: lvl.tubes.slice(), moves: replay.slice(), cap: lvl.capacity, level: daily ? 0 : track.level };
    board.classList.add('solved');
    if (challenge) return setTimeout(() => app.onChallengeResult(challenge, moves), 700);
    setTimeout(() => app.onLevelResult(daily ? 'daily' : 'sort', { win: true, stars, coins, moves, level: daily ? 0 : track.level, boss: lvl.boss }), 700);
  }

  render();
  if (pity) setTimeout(() => app.ammi(t('ammiHelp3')), 100);
  return () => clearTimeout(checkTimer);
}
