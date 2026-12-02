// Feature panels opened from the home screen.
import { h, clear, rewardText } from './dom.js';
import { t, LANGS, setLang, itemName, regText } from './i18n.js';
import { sfx, setAudioSettings } from './audio.js';
import { CALENDAR, calendarStatus, claimCalendar, refreshMissions, claimMission, spinStatus, spinWheel, wheelOdds, WHEEL, trackMission } from '../core/daily.js';
import { CARDS, SETS, setStatus, claimSet, REGULARS, BEAT_AT } from '../core/collection.js';
import { leagueTable, TIERS, refreshEvent, EVENT_MILESTONES, claimEventMilestone, currentTheme, EVENT_THEMES } from '../core/liveops.js';
import { PRODUCTS, COSMETICS } from '../core/monetization.js';
import { defaultState } from '../core/state.js';
import { refreshSeason, seasonInfo, seasonTier, claimSeasonReward, FREE_TRACK, GOLD_TRACK, TIERS as PASS_TIERS, XP_PER_TIER, GOLD_PRICE, addSeasonXp } from '../core/season.js';
import { PETS, FEED_COST, adoptPet, feedPet, isHappy } from '../core/pets.js';
import { dateKey } from '../core/time.js';

const rerender = (app) => app.screen === 'home' && app.go('home');

// ---------- Daily: Chai Calendar + Daily Challenge ----------
export function openDaily(app) {
  const s = app.state;
  const st = calendarStatus(s, app.now());
  const cells = CALENDAR.map((r, i) => h('div', { class: 'cal-cell' + (i < st.day || (!st.canClaim && i === (st.day + 6) % 7 && i <= st.day) ? ' done' : '') + (i === st.day && st.canClaim ? ' today' : '') + (i === 6 ? ' best' : '') },
    h('small', {}, t('day', { n: i + 1 })), h('div', {}, rewardText(r))));
  const dcDone = s.dailyChallenge.day === s.missions.dayKey && s.dailyChallenge.done;
  const box = h('div', { class: 'modal-body' },
    h('h2', {}, '📅 ' + t('calendar')),
    h('div', { class: 'cal' }, cells),
    h('p', {}, '🔥 ' + t('streak', { n: st.streak }) + '   🧊 ' + t('freezes', { n: st.freezes })),
    st.paused ? h('p', { class: 'muted' }, t('streakPaused')) : null,
    st.canClaim ? h('button', { class: 'btn btn-big', onclick: () => {
      const r = claimCalendar(s, app.now());
      if (!r) return;
      if (r.usedFreeze) app.toast(t('freezeUsed'));
      app.rewardModal(t('day', { n: (s.daily.calendarDay + 6) % 7 + 1 }), r.reward, { adDouble: true, onClose: () => rerender(app) });
    } }, t('claim')) : h('p', { class: 'center muted' }, t('claimed')),
    h('hr'),
    h('h3', {}, '🧩 ' + t('dailyChallenge')),
    h('p', { class: 'muted' }, t('dailyChallengeDesc')),
    dcDone ? h('p', {}, t('done')) : h('button', { class: 'btn', onclick: () => { app.closeModal(true); app.go('sort', { daily: true }); } }, t('play')),
  );
  app.modal(box);
}

// ---------- Missions ----------
export function openMissions(app) {
  const s = app.state;
  refreshMissions(s, app.now());
  const list = (key) => s.missions[key].map((m, i) => h('div', { class: 'mission' },
    h('div', { class: 'mission-text' }, t('m_' + m.id, { g: m.goal }), h('small', {}, rewardText(m.reward))),
    h('div', { class: 'progress small' }, h('div', { class: 'progress-fill', style: { width: (m.progress / m.goal) * 100 + '%' } }), h('span', {}, `${m.progress}/${m.goal}`)),
    m.claimed ? h('span', { class: 'maxed' }, '✓') : h('button', { class: 'btn small', disabled: m.progress < m.goal, onclick: () => {
      const r = claimMission(s, key, i);
      if (r) addSeasonXp(s, app.now(), key === 'weekly' ? 120 : 50);
      if (r) app.rewardModal(t('missions'), r, { onClose: () => openMissions(app) });
    } }, t('claim'))));
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '📜 ' + t('missions')),
    h('h3', {}, t('dailyMissions')), list('daily'),
    h('h3', {}, t('weeklyMissions')), list('weekly')));
}

// ---------- Lucky Spin (real odds shown) ----------
export function openSpin(app) {
  const s = app.state;
  const st = spinStatus(s, app.now());
  const seg = 360 / WHEEL.length;
  const colors = ['#F6C453', '#E8833A', '#2FA58A', '#C8283F', '#6E3E1C', '#3D6E8F', '#EC8FB0', '#8DBF5A'];
  const wheel = h('div', { class: 'wheel', style: { background: `conic-gradient(${WHEEL.map((_, i) => `${colors[i]} ${i * seg}deg ${(i + 1) * seg}deg`).join(',')})` } },
    WHEEL.map((w, i) => h('span', { class: 'wheel-label', style: { transform: `rotate(${i * seg + seg / 2}deg) translateY(-92px)` } }, rewardText(w.reward))));
  const odds = wheelOdds();
  const doSpin = (viaAd) => {
    const go = () => {
      const r = spinWheel(s, app.now(), app.rand, viaAd);
      if (!r) return;
      trackMission(s, 'spin');
      const turns = 5 * 360 + (360 - (r.index * seg + seg / 2));
      wheel.style.transition = 'transform 2.6s cubic-bezier(.2,.8,.2,1)';
      wheel.style.transform = `rotate(${turns}deg)`;
      sfx.pour(2.4);
      setTimeout(() => app.rewardModal(t('spin'), r.reward, { onClose: () => rerender(app) }), 2700);
    };
    viaAd ? app.watchAd(go) : go();
  };
  app.modal(h('div', { class: 'modal-body center' },
    h('h2', {}, '🎡 ' + t('spin')),
    h('div', { class: 'wheel-wrap' }, h('div', { class: 'wheel-pointer' }, '▼'), wheel),
    st.free ? h('button', { class: 'btn btn-big', onclick: (e) => { e.target.disabled = true; doSpin(false); } }, t('spinFree'))
      : st.adLeft > 0 ? h('button', { class: 'btn btn-ad', onclick: (e) => { e.target.disabled = true; doSpin(true); } }, '▶ ' + t('spinAd', { n: st.adLeft }))
        : h('p', {}, t('spinDone')),
    h('details', {}, h('summary', {}, t('odds')), h('ul', { class: 'odds' }, WHEEL.map((w, i) => h('li', {}, rewardText(w.reward) + ' — ' + odds[i] + '%'))))));
}

// ---------- Album: Recipe Book + Truck-Art ----------
export function openAlbum(app, tab = 'recipe') {
  const s = app.state;
  const cards = CARDS.filter((c) => c.album === tab);
  const sets = SETS.filter((set) => CARDS.find((c) => c.id === set.cards[0]).album === tab);
  app.modal(h('div', { class: 'modal-body' },
    h('div', { class: 'tabs' },
      h('button', { class: 'tab' + (tab === 'recipe' ? ' active' : ''), onclick: () => openAlbum(app, 'recipe') }, '📖 ' + t('recipeBook')),
      h('button', { class: 'tab' + (tab === 'truck' ? ' active' : ''), onclick: () => openAlbum(app, 'truck') }, '🚚 ' + t('truckAlbum'))),
    h('div', { class: 'album' }, cards.map((c) => {
      const n = s.collection.cards[c.id] || 0;
      return h('div', { class: 'card' + (n ? '' : ' missing') + (c.rare ? ' rare' : '') }, h('div', { class: 'card-emoji' }, n ? c.emoji : '❔'), h('small', {}, itemName(c.id)), n > 1 ? h('i', { class: 'count' }, '×' + n) : null);
    })),
    h('h3', {}, 'Sets'),
    sets.map((set) => {
      const st = setStatus(s, set);
      return h('div', { class: 'mission' },
        h('div', { class: 'mission-text' }, h('b', {}, t('set_' + set.id)), h('small', {}, set.cards.map((id) => (s.collection.cards[id] ? '✅' : '⬜') + itemName(id)).join(' ')), h('small', {}, t('setReward', { g: set.gems, b: Math.round(set.tipBonus * 100) }))),
        st.claimed ? h('span', { class: 'maxed' }, '✓') : h('button', { class: 'btn small', disabled: !st.complete, onclick: () => { const r = claimSet(s, set.id); if (r) app.rewardModal(t('set_' + set.id), { gems: 0 }, { text: `💎 +${r.gems}`, onClose: () => openAlbum(app, tab) }); } }, `${st.have}/${st.total}`));
    })));
}

// ---------- Regulars ----------
export function openRegulars(app) {
  const s = app.state;
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '🧑‍🤝‍🧑 ' + t('regulars')),
    REGULARS.map((r) => {
      const prog = s.regulars[r.id] || { served: 0, beats: 0 };
      const txt = regText(r.id);
      return h('div', { class: 'regular' },
        h('div', { class: 'reg-head' }, h('span', { class: 'big-emoji small' }, r.emoji), h('div', {}, h('b', {}, txt.name), h('div', { class: 'muted' }, txt.role + ' · ☕×' + prog.served))),
        txt.beats.map((b, i) => (i < prog.beats ? h('p', { class: 'bubble' }, '“' + b + '”') : h('p', { class: 'muted small' }, '🔒 ' + t('storyLocked', { n: BEAT_AT[i] })))));
    })));
}

// ---------- Streetside ----------
const POST_TEXT = {
  sort: ['Rang dekho! Aaj ki chai bilkul set 🎨', 'Sort master at work ☕'],
  rush: ['Rush hour mein bhi perfect pour! 🔥', 'Aaj dhaba full tha 🙌'],
  upgrade: ['Naya saaman aa gaya ✨', 'Dhaba chamak raha hai 💡'],
  glowUp: ['GLOW-UP! Pehle aur ab dekho 😍', 'Naya ilaqa khul gaya 🎉'],
};
const COMMENTS = ['Wah bhai wah! 😍', 'Kal aaunga pakka', 'Chai ki khushboo yahan tak aa rahi hai', 'Truck art 🔥', 'Ammi ko salam!', 'Best dhaba in town'];

export function openStreetside(app) {
  const s = app.state;
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '📱 ' + t('streetside')),
    h('p', { class: 'muted small' }, t('streetsideNote')),
    h('p', {}, h('b', {}, t('followers', { n: s.streetside.followers }))),
    s.streetside.posts.length ? s.streetside.posts.map((p) => h('div', { class: 'post' },
      h('div', {}, (POST_TEXT[p.type] || POST_TEXT.sort)[p.likes % 2]),
      h('small', { class: 'muted' }, `❤️ ${p.likes}   💬 ${COMMENTS[p.comment]}`))) : h('p', { class: 'muted' }, '—')));
}

// ---------- Rush League ----------
export function openLeague(app) {
  const s = app.state;
  const rows = leagueTable(s, app.now());
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '🏆 ' + t('league') + ' — ' + t('tier_' + TIERS[s.league.tier])),
    h('p', { class: 'muted small' }, t('leagueNote') + ' ' + t('top5')),
    h('ol', { class: 'league' }, rows.map((r, i) => h('li', { class: (r.you ? 'you' : '') + (i < 5 ? ' promo' : '') }, h('span', {}, r.you ? '⭐ ' + t('you') : `${r.name} · ${r.city}`), h('b', {}, r.score))))));
}

// ---------- Event (template #1: weekly tournament, reskinned per festival) ----------
export function openEvent(app) {
  const s = app.state;
  const ev = refreshEvent(s, app.now());
  const theme = [...EVENT_THEMES].find((x) => x.id === ev.theme) || currentTheme(app.now());
  const max = EVENT_MILESTONES[EVENT_MILESTONES.length - 1].points;
  app.modal(h('div', { class: 'modal-body event', style: { '--theme': theme.color } },
    h('h2', {}, theme.emoji + ' ' + t('ev_' + theme.id)),
    h('p', { class: 'muted' }, t('eventDesc') + ' · ' + itemName(theme.dish)),
    h('div', { class: 'progress' }, h('div', { class: 'progress-fill', style: { width: Math.min(100, (ev.points / max) * 100) + '%' } }), h('span', {}, t('eventPoints', { n: ev.points }))),
    EVENT_MILESTONES.map((m, i) => h('div', { class: 'mission' },
      h('div', { class: 'mission-text' }, h('b', {}, m.points + ' pts'), h('small', {}, rewardText(m.reward))),
      ev.claimed.includes(i) ? h('span', { class: 'maxed' }, '✓') : h('button', { class: 'btn small', disabled: ev.points < m.points, onclick: () => { const r = claimEventMilestone(s, i); if (r) app.rewardModal(t('event'), r, { onClose: () => openEvent(app) }); } }, t('claim'))))));
}

// ---------- Shop (demo purchases) ----------
export function openShop(app) {
  const s = app.state;
  const offer = app.starterOffer();
  const buy = (p, after) => {
    if (!confirm(t('demoPurchase') + `\n\n${p.price}`)) return;
    s.shop.payer = true;
    after();
    app.save();
    app.toast(t('boughtThanks'));
  };
  const hrs = offer ? Math.ceil(offer.msLeft / 3600000) + 'h' : '';
  const boosterPrices = [['undo', '↩️', 80], ['hint', '💡', 120], ['kettle', '🫖', 150], ['shuffle', '🔀', 100], ['freeze', '🧊', 120], ['time30', '⏱️', 150]];
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '🛒 ' + t('shop')),
    offer ? h('div', { class: 'offer' },
      h('b', {}, '👵🏽 ' + t('starterPack')), h('p', {}, t('starterDesc')), h('small', {}, '⏳ ' + t('endsIn', { t: hrs })),
      h('button', { class: 'btn', onclick: () => buy(PRODUCTS.starter, () => { s.shop.starterBought = true; app.closeModal(true); app.rewardModal(t('starterPack'), PRODUCTS.starter.grant); }) }, PRODUCTS.starter.price)) : null,
    h('div', { class: 'shop-row' },
      h('div', {}, h('b', {}, '🚫📺 ' + t('removeAds')), h('p', { class: 'small muted' }, t('removeAdsDesc'))),
      s.shop.removeAds ? h('span', { class: 'maxed' }, t('owned')) : h('button', { class: 'btn small', onclick: () => buy(PRODUCTS.removeAds, () => { s.shop.removeAds = true; openShop(app); }) }, PRODUCTS.removeAds.price)),
    ['gemsS', 'gemsM'].map((id) => h('div', { class: 'shop-row' }, h('b', {}, '💎 ' + t('gemsPack', { n: PRODUCTS[id].grant.gems })),
      h('button', { class: 'btn small', onclick: () => buy(PRODUCTS[id], () => { s.gems += PRODUCTS[id].grant.gems; app.refreshHeader(); }) }, PRODUCTS[id].price))),
    h('h3', {}, t('boostersShop')),
    h('div', { class: 'booster-shop' }, boosterPrices.map(([k, icon, price]) => h('button', { class: 'booster', onclick: () => {
      if (s.coins < price) return app.toast('🪙 ' + price);
      s.coins -= price; s.boosters[k] = (s.boosters[k] || 0) + 1; app.refreshHeader(); app.save(); sfx.chaching(); openShop(app);
    } }, icon, h('small', {}, t(k === 'kettle' ? 'extraKettle' : k)), h('i', { class: 'count' }, s.boosters[k] || 0), h('small', {}, '🪙' + price)))),
    h('h3', {}, t('cosmetics')),
    ['glass', 'outfit', 'truck', 'cloth'].map((slot) => [
      h('h4', { class: 'slot-title' }, t('slot_' + slot)),
      h('div', { class: 'booster-shop' }, COSMETICS.filter((c) => c.slot === slot).map((c) => {
        const owned = s.shop.owned.includes(c.id);
        const equipped = s.shop.equipped[slot] === c.id;
        const label = owned ? (equipped ? t('equipped') : t('equip')) : c.pass ? t('passOnly') : c.gems ? '💎' + c.gems : '🪙' + c.coins;
        return h('button', { class: 'booster' + (equipped ? ' active' : ''), disabled: !owned && c.pass, onclick: () => {
          if (owned) { s.shop.equipped[slot] = equipped && slot !== 'glass' ? null : c.id; app.save(); return openShop(app); }
          const cur = c.gems ? 'gems' : 'coins';
          const price = c.gems || c.coins;
          if (s[cur] < price) return app.toast((c.gems ? '💎' : '🪙') + price);
          s[cur] -= price; s.shop.owned.push(c.id); s.shop.equipped[slot] = c.id; app.refreshHeader(); app.save(); sfx.perfect(); openShop(app);
        } }, c.emoji, h('small', {}, label));
      }))])));
}

// ---------- Settings ----------
export function openSettings(app) {
  const s = app.state;
  const toggle = (key) => h('button', { class: 'btn small', onclick: () => { s.settings[key] = !s.settings[key]; setAudioSettings(s.settings); app.save(); openSettings(app); } }, s.settings[key] ? t('on') : t('off'));
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '⚙️ ' + t('settings')),
    h('div', { class: 'shop-row' }, h('b', {}, t('language')), h('div', { class: 'row' }, LANGS.map((l) => h('button', { class: 'btn small' + (s.lang === l.id ? '' : ' btn-ghost'), onclick: () => { s.lang = l.id; setLang(l.id); app.save(); app.closeModal(true); app.go(app.screen === 'home' ? 'home' : app.screen); } }, l.label)))),
    h('div', { class: 'shop-row' }, h('b', {}, t('sound')), toggle('sound')),
    h('div', { class: 'shop-row' }, h('b', {}, t('haptics')), toggle('haptics')),
    h('hr'),
    h('button', { class: 'btn btn-ghost danger', onclick: () => { if (confirm(t('resetConfirm'))) { app.state = defaultState(app.now()); app.save(); location.reload(); } } }, t('resetProgress')),
    h('p', { class: 'muted small center' }, 'Tandoor Tycoon v0.1 · offline-first')));
}

// ---------- Season Pass ----------
export function openSeason(app) {
  const s = app.state;
  const now = app.now();
  const season = refreshSeason(s, now);
  const info = seasonInfo(now);
  const tier = seasonTier(season.xp);
  const daysLeft = Math.max(1, Math.ceil((info.endsAt - now) / 86400000));
  const cosmeticLabel = (r) => (r.cosmetic ? (COSMETICS.find((c) => c.id === r.cosmetic)?.emoji || '🎁') + ' ' + t('slot_' + COSMETICS.find((c) => c.id === r.cosmetic)?.slot) : rewardText(r));
  const cell = (track, i) => {
    const r = (track === 'gold' ? GOLD_TRACK : FREE_TRACK)[i];
    const claimedList = track === 'gold' ? season.claimedGold : season.claimedFree;
    const done = claimedList.includes(i);
    const reachable = i < tier && (track === 'free' || season.gold);
    return h('button', { class: 'pass-cell ' + track + (done ? ' done' : '') + (reachable && !done ? ' ready' : ''), disabled: !reachable || done, onclick: () => {
      const rw = claimSeasonReward(s, track, i);
      if (rw) app.rewardModal(t('seasonPass'), rw.cosmetic ? { ...rw } : rw, { text: rw.cosmetic ? cosmeticLabel(rw) : '', onClose: () => openSeason(app) });
    } }, done ? '✓' : (track === 'gold' && !season.gold ? '🔒 ' : '') + cosmeticLabel(r));
  };
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '🎫 ' + t('seasonPass') + ' — ' + info.theme.emoji + ' ' + t('ev_' + info.theme.id)),
    h('p', { class: 'muted small' }, t('seasonEnds', { n: daysLeft }) + ' · ' + t('xp', { n: season.xp })),
    h('div', { class: 'progress' }, h('div', { class: 'progress-fill', style: { width: (season.xp / (PASS_TIERS * XP_PER_TIER)) * 100 + '%' } }), h('span', {}, t('tierN', { n: tier }) + ' / ' + PASS_TIERS)),
    season.gold ? null : h('div', { class: 'offer' }, h('b', {}, '✨ ' + t('goldTrack')), h('small', {}, t('goldDesc')),
      h('button', { class: 'btn', onclick: () => {
        if (!confirm(t('demoPurchase') + `\n\n${GOLD_PRICE.price}`)) return;
        season.gold = true; s.shop.payer = true; app.save(); openSeason(app);
      } }, t('buyGold') + ' · ' + GOLD_PRICE.price)),
    h('div', { class: 'pass-grid' },
      h('b', {}, '#'), h('b', {}, t('freeTrack')), h('b', {}, '✨ ' + t('goldTrack')),
      Array.from({ length: PASS_TIERS }, (_, i) => [h('span', { class: 'pass-n' + (i < tier ? ' on' : '') }, i + 1), cell('free', i), cell('gold', i)]))));
}

// ---------- Pets ----------
export function openPets(app) {
  const s = app.state;
  const now = app.now();
  app.modal(h('div', { class: 'modal-body' },
    h('h2', {}, '🐾 ' + t('pets')),
    PETS.map((p) => {
      const owned = s.pets.owned.includes(p.id);
      const happy = owned && isHappy(s, p.id, now);
      const fedToday = s.pets.fed[p.id] === dateKey(now);
      return h('div', { class: 'regular' },
        h('div', { class: 'reg-head' }, h('span', { class: 'big-emoji small' + (happy ? ' bounce-soft' : '') }, p.emoji),
          h('div', {}, h('b', {}, t('pet_' + p.id)), h('div', { class: 'muted small' }, t('petDesc_' + p.id)), owned ? h('div', {}, happy ? t('happy') : t('hungry')) : null)),
        owned
          ? h('button', { class: 'btn small', disabled: fedToday, onclick: () => { if (feedPet(s, p.id, now)) { sfx.pop(); app.refreshHeader(); app.save(); openPets(app); } else app.toast('🪙 ' + FEED_COST); } }, fedToday ? '✓ ' + t('happy') : t('feed'))
          : h('button', { class: 'btn small', onclick: () => { if (adoptPet(s, p.id)) { sfx.perfect(); feedPet(s, p.id, now); app.refreshHeader(); app.save(); openPets(app); } else app.toast('🪙 ' + p.cost); } }, t('adopt') + ' · 🪙' + p.cost));
    })));
}
