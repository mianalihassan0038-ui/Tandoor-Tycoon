// Viral tools: 9:16 share cards and a 15-sec "Sort Solve" clip (watermarked, no account needed).
import { t } from './i18n.js';
import { colorOf, pour } from '../core/sortEngine.js';
import { ZONES, itemTier } from '../core/meta.js';

const W = 540;
const H = 960;

// Web build is served from GitHub Pages; the APK links there too so friends can play in a browser.
export const WEB_URL = 'https://mianalihassan0038-ui.github.io/Tandoor-Tycoon/';
function link(ch) {
  const native = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const base = native || location.protocol === 'file:' ? WEB_URL : location.origin + location.pathname;
  return ch && ch.level && ch.target ? `${base}?challenge=${ch.kind}-${ch.level}&target=${ch.target}` : base;
}

function bg(ctx, c1 = '#FFB347', c2 = '#C75300') {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
}

function watermark(ctx) {
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.fillRect(0, H - 90, W, 90);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.fillText('🔥 Tandoor Tycoon', W / 2, H - 50);
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText(t('shareText').slice(0, 48), W / 2, H - 20);
}

async function deliver(app, blob, name, ch = null) {
  const file = new File([blob], name, { type: blob.type });
  const text = t('shareText') + ' ' + link(ch);
  try {
    if (navigator.canShare && navigator.canShare({ files: [file] })) {
      await navigator.share({ files: [file], text });
      return;
    }
  } catch {
    /* user cancelled */
    return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  app.toast('💾 ' + t('saved'));
}

function canvas() {
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  return c;
}

function drawTubes(ctx, tubes, cap, highlight = -1, lift = 0) {
  const n = tubes.length;
  const perRow = n > 7 ? Math.ceil(n / 2) : n;
  const tw = Math.min(70, (W - 60) / perRow - 14);
  const th = tw * 3.2;
  tubes.forEach((tube, i) => {
    const row = Math.floor(i / perRow);
    const col = i % perRow;
    const rowCount = row === 0 ? Math.min(perRow, n) : n - perRow;
    const startX = (W - rowCount * (tw + 14)) / 2;
    const x = startX + col * (tw + 14);
    const y = 260 + row * (th + 60) - (i === highlight ? lift : 0);
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x, y, tw, th, [6, 6, tw / 2, tw / 2]);
    ctx.fill();
    ctx.stroke();
    const sh = (th - 12) / cap;
    for (let k = 0; k < tube.length; k++) {
      ctx.fillStyle = colorOf(tube[k]).color;
      ctx.fillRect(x + 4, y + th - 6 - (k + 1) * sh, tw - 8, sh - 1);
    }
  });
}

/** Records the player's own solve as a vertical clip. Falls back to an image card. */
async function sortClip(app, replay) {
  const c = canvas();
  const ctx = c.getContext('2d');
  if (!c.captureStream || !window.MediaRecorder) return null;
  const type = ['video/webm;codecs=vp9', 'video/webm', 'video/mp4'].find((x) => MediaRecorder.isTypeSupported(x));
  if (!type) return null;
  const stream = c.captureStream(30);
  const rec = new MediaRecorder(stream, { mimeType: type, videoBitsPerSecond: 1_500_000 });
  const chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  const stopped = new Promise((r) => (rec.onstop = r));
  rec.start();
  const per = Math.min(450, 12000 / Math.max(1, replay.moves.length));
  let tubes = replay.tubes.slice();
  const frame = (title, hl = -1, lift = 0) => {
    bg(ctx);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = 'bold 44px system-ui, sans-serif';
    ctx.fillText(title, W / 2, 120);
    ctx.font = '26px system-ui, sans-serif';
    ctx.fillText(t('chaiSort') + (replay.level ? ' · ' + t('level', { n: replay.level }) : ''), W / 2, 170);
    drawTubes(ctx, tubes, replay.cap, hl, lift);
    watermark(ctx);
  };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  frame('☕ Sort Solve');
  await wait(600);
  for (const [a, b] of replay.moves) {
    frame('☕ Sort Solve', a, 24);
    await wait(per * 0.5);
    tubes = pour(tubes, a, b, replay.cap)?.tubes || tubes;
    frame('☕ Sort Solve');
    await wait(per * 0.5);
  }
  frame('✨ ' + t('perfect'));
  await wait(1500);
  rec.stop();
  await stopped;
  return new Blob(chunks, { type: type.split(';')[0] });
}

export async function shareLevelCard(app, kind, res, fail = false, chOverride = null) {
  const ch = chOverride || (kind === 'serve' ? { kind, level: res.level, target: res.score } : kind === 'sort' && res.moves ? { kind, level: res.level, target: res.moves } : null);
  if (!fail && kind !== 'serve' && app.lastSortReplay && app.lastSortReplay.moves.length) {
    app.toast('🎬 ' + t('making'), 3000);
    const blob = await sortClip(app, app.lastSortReplay);
    if (blob) return deliver(app, blob, 'tandoor-tycoon-sort.' + (blob.type.includes('mp4') ? 'mp4' : 'webm'), ch);
  }
  const c = canvas();
  const ctx = c.getContext('2d');
  fail ? bg(ctx, '#6B7A8F', '#2B2F3A') : bg(ctx);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = '160px system-ui, sans-serif';
  ctx.fillText(fail ? '😱☕' : kind === 'serve' ? '🔥☕' : '🧪✨', W / 2, 330);
  ctx.font = 'bold 48px system-ui, sans-serif';
  ctx.fillText(fail ? 'Rush Hour Chaos!' : kind === 'serve' ? 'Rush Hour Hero' : 'Sort Solved', W / 2, 460);
  ctx.font = '34px system-ui, sans-serif';
  ctx.fillText((kind === 'serve' ? t('shift', { n: res.level }) : t('level', { n: res.level || 1 })) + (res.score ? ` · 🪙 ${res.score}` : ''), W / 2, 530);
  ctx.font = '70px system-ui, sans-serif';
  ctx.fillText('★'.repeat(res.stars || 0) + '☆'.repeat(3 - (res.stars || 0)), W / 2, 640);
  ctx.font = 'bold 32px system-ui, sans-serif';
  ctx.fillText('Can you do better?', W / 2, 740);
  watermark(ctx);
  c.toBlob((b) => deliver(app, b, 'tandoor-tycoon.png', fail ? null : ch), 'image/png');
}

/** Before/after Dhaba Glow-Up card. */
export function shareGlowUp(app, zi) {
  const c = canvas();
  const ctx = c.getContext('2d');
  bg(ctx, '#2B1B3F', '#C75300');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 46px system-ui, sans-serif';
  ctx.fillText('✨ Dhaba Glow-Up ✨', W / 2, 110);
  ctx.font = '28px system-ui, sans-serif';
  ctx.fillText(t('zone_' + ZONES[zi].id), W / 2, 160);
  const items = ZONES[zi].items;
  const half = (y, after) => {
    ctx.fillStyle = after ? 'rgba(255,230,150,.25)' : 'rgba(0,0,0,.3)';
    ctx.fillRect(30, y, W - 60, 300);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.fillText(after ? 'AB / AFTER' : 'PEHLE / BEFORE', W / 2, y + 40);
    ctx.font = '60px system-ui, sans-serif';
    items.forEach((it, i) => {
      const tier = itemTier(app.state.dhaba, it.id);
      if (!after || tier === 0) ctx.globalAlpha = 0.18;
      ctx.fillText(it.emoji, 80 + (i % 3) * 190, y + 130 + Math.floor(i / 3) * 110);
      ctx.globalAlpha = 1;
    });
    if (after && itemTier(app.state.dhaba, items[4].id) > 0) {
      ctx.font = '30px system-ui, sans-serif';
      ctx.fillText('✨'.repeat(10), W / 2, y + 290);
    }
  };
  half(200, false);
  half(530, true);
  watermark(ctx);
  c.toBlob((b) => deliver(app, b, 'tandoor-tycoon-glowup.png'), 'image/png');
}
