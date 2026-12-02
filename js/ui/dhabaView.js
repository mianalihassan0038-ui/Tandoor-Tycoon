// Dhaba Build — stars build/decorate; next area visible but locked; Area Chest on completion.
import { h, clear } from './dom.js';
import { t } from './i18n.js';
import { sfx } from './audio.js';
import { ZONES, MAX_TIER, itemTier, tierCost, upgradeItem, zoneProgress, isZoneComplete, claimAreaChest } from '../core/meta.js';
import { trackMission } from '../core/daily.js';
import { addPost } from '../core/liveops.js';
import { shareGlowUp } from './share.js';
import { COSMETICS } from '../core/monetization.js';
import { PETS } from '../core/pets.js';
import { currentTheme } from '../core/liveops.js';

const POS = [
  { left: '12%', bottom: '30%' }, { left: '34%', bottom: '24%' }, { left: '58%', bottom: '14%' },
  { left: '80%', bottom: '22%' }, { left: '50%', bottom: '70%' }, { left: '82%', bottom: '58%' },
];

export function dhabaScene(state, zi, mini = false) {
  const z = ZONES[zi];
  const scene = h('div', { class: `scene zone-${z.id}` + (mini ? ' mini' : '') });
  scene.append(h('div', { class: 'scene-sky' }), h('div', { class: 'scene-ground' }), h('div', { class: 'scene-stall' }, '🏚️'));
  z.items.forEach((it, i) => {
    const tier = itemTier(state.dhaba, it.id);
    const el = h('div', { class: 'scene-item tier-' + tier, style: POS[i] }, it.emoji);
    scene.append(el);
  });
  const eq = state.shop.equipped || {};
  const cos = (slot) => COSMETICS.find((c) => c.id === eq[slot]);
  const truck = cos('truck');
  if (truck) scene.querySelectorAll('.scene-item')[5].style.filter = `hue-rotate(${truck.hue}deg) saturate(1.6)`;
  const cloth = cos('cloth');
  if (cloth) scene.append(h('div', { class: 'scene-cloth', style: { background: `repeating-linear-gradient(45deg, ${cloth.color} 0 8px, #fff3 8px 12px)` } }));
  const outfit = cos('outfit');
  scene.append(h('div', { class: 'scene-chaiwala' }, '🧑🏽‍🍳', outfit ? h('span', { class: 'outfit' }, outfit.emoji) : null));
  const pet = (state.pets?.owned || []).map((id) => PETS.find((p) => p.id === id).emoji).join('');
  if (pet) scene.append(h('div', { class: 'scene-pet' }, pet));
  const theme = currentTheme(Date.now());
  if (theme.id !== 'chaiCup') scene.append(h('div', { class: 'scene-festival' }, theme.emoji + theme.emoji + theme.emoji));
  const lights = itemTier(state.dhaba, z.items[4].id);
  if (lights > 0) scene.append(h('div', { class: 'scene-lights' }, '✨'.repeat(lights * 4)));
  return scene;
}

export function renderDhaba(app, main, params = {}) {
  const st = app.state;
  let viewZone = st.dhaba.zone;
  const body = h('div', { class: 'dhaba-body' });
  main.append(
    h('div', { class: 'game-top' },
      h('button', { class: 'btn-icon', onclick: () => app.go('home'), 'aria-label': t('back') }, '←'),
      h('div', { class: 'game-title' }, h('b', {}, '🏗️ ' + t('dhaba'))),
      h('span', { class: 'pill' }, '⭐ ', h('b', { id: 'dh-stars' }, st.stars))),
    body);

  function render() {
    clear(body);
    const zi = viewZone;
    const z = ZONES[zi];
    const current = zi === st.dhaba.zone;
    const prog = zoneProgress(st.dhaba, zi);
    const tabs = h('div', { class: 'zone-tabs' }, ZONES.map((zz, i) => {
      const locked = i > st.dhaba.zone;
      return h('button', { class: 'zone-tab' + (i === zi ? ' active' : '') + (locked ? ' locked' : ''), onclick: () => { viewZone = i; render(); } }, zz.emoji + ' ' + t('zone_' + zz.id) + (locked ? ' 🔒' : ''));
    }), h('div', { class: 'zone-tab locked ghost' }, '🌊 ' + t('comingSoon')));
    body.append(tabs);

    const locked = zi > st.dhaba.zone;
    const scene = dhabaScene(st, zi);
    if (locked) scene.classList.add('locked-scene');
    body.append(scene);
    body.append(h('div', { class: 'progress' }, h('div', { class: 'progress-fill', style: { width: (prog.done / prog.total) * 100 + '%' } }), h('span', {}, `${prog.done}/${prog.total}`)));

    if (locked) {
      body.append(h('p', { class: 'center muted' }, t('locked') + ' — ' + t('zoneNext') + ': ' + t('zone_' + ZONES[st.dhaba.zone].id)));
    }

    if (isZoneComplete(st.dhaba, zi) && !st.dhaba.chestsOpened.includes(zi)) {
      body.append(h('button', { class: 'btn btn-big glow', onclick: () => {
        const r = claimAreaChest(st, zi);
        if (!r) return;
        addPost(st, app.now(), 'glowUp', { zone: z.id });
        app.rewardModal(t('zoneDone') + ' 🎁', r, { onClose: () => { viewZone = st.dhaba.zone; app.go('dhaba'); } });
      } }, t('areaChest')));
    }

    const list = h('div', { class: 'items' });
    z.items.forEach((it) => {
      const tier = itemTier(st.dhaba, it.id);
      const cost = tierCost(zi, tier + 1);
      const dots = h('span', { class: 'tier-dots' }, Array.from({ length: MAX_TIER }, (_, k) => h('i', { class: k < tier ? 'on' : '' })));
      const btn = tier >= MAX_TIER ? h('span', { class: 'maxed' }, t('maxed'))
        : h('button', { class: 'btn small' + (st.stars >= cost ? '' : ' dim'), disabled: !current, onclick: () => doUpgrade(it.id) }, t('upgrade') + ' ' + t('cost', { n: cost }));
      list.append(h('div', { class: 'item-row' },
        h('span', { class: 'item-emoji' }, it.emoji),
        h('div', { class: 'item-info' }, h('b', {}, t('item_' + it.id)), h('small', {}, t('kind_' + it.kind)), dots),
        btn));
    });
    body.append(list);
    body.append(h('button', { class: 'btn btn-ghost', onclick: () => shareGlowUp(app, zi) }, '📤 ' + t('glowUp')));
  }

  function doUpgrade(id) {
    const r = upgradeItem(st, id);
    if (!r.ok) {
      if (r.reason === 'stars') app.toast(t('notEnoughStars'));
      return;
    }
    sfx.perfect();
    trackMission(st, 'upgrade');
    addPost(st, app.now(), 'upgrade', { item: id });
    app.refreshHeader();
    const se = document.getElementById('dh-stars');
    if (se) se.textContent = st.stars;
    app.save();
    render();
    body.querySelectorAll('.scene-item').forEach((el) => el.classList.add('bounce'));
    if (params.tutorial && !st.tutorialDone) {
      st.tutorialDone = true;
      app.save();
      setTimeout(() => app.ammi(t('tutDone'), () => app.go('home')), 600);
    }
  }

  render();
}
