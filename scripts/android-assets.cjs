// Regenerates Android launcher icons + splash screens from icons/icon.svg.
// Run: node scripts/android-assets.cjs   (needs Playwright + Chromium installed)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const RES = path.join(ROOT, 'android/app/src/main/res');
const svg = fs.readFileSync(path.join(ROOT, 'icons/icon.svg'), 'utf8');
// Foreground for adaptive icons: same art without the orange rounded square, inside the 66% safe zone.
const fgSvg = svg.replace(/<rect[^>]*\/>/, '');

const DENS = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };

function pngSize(file) {
  const b = fs.readFileSync(file);
  return { w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  async function render(html, w, h, out, transparent = false) {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(`<html><body style="margin:0;width:${w}px;height:${h}px;overflow:hidden;${transparent ? 'background:transparent' : ''}">${html}</body></html>`);
    await page.screenshot({ path: out, omitBackground: transparent });
  }
  for (const [d, k] of Object.entries(DENS)) {
    const dir = path.join(RES, `mipmap-${d}`);
    const s = Math.round(48 * k);
    const full = `<div style="width:${s}px;height:${s}px">${svg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</div>`;
    await render(full, s, s, path.join(dir, 'ic_launcher.png'), true);
    const round = `<div style="width:${s}px;height:${s}px;border-radius:50%;overflow:hidden;background:#C75300">${fgSvg.replace('<svg ', `<svg width="${s}" height="${s}" `)}</div>`;
    await render(round, s, s, path.join(dir, 'ic_launcher_round.png'), true);
    const f = Math.round(108 * k);
    const inner = Math.round(f * 0.62);
    const fg = `<div style="width:${f}px;height:${f}px;display:flex;align-items:center;justify-content:center">${fgSvg.replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</div>`;
    await render(fg, f, f, path.join(dir, 'ic_launcher_foreground.png'), true);
  }
  // splash screens: keep each file's existing size
  const splashDirs = fs.readdirSync(RES).filter((d) => d.startsWith('drawable'));
  for (const d of splashDirs) {
    const file = path.join(RES, d, 'splash.png');
    if (!fs.existsSync(file)) continue;
    const { w, h } = pngSize(file);
    const icon = Math.round(Math.min(w, h) * 0.32);
    const html = `<div style="width:${w}px;height:${h}px;background:#FFFBF1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${Math.round(icon * 0.12)}px;font-family:system-ui,sans-serif">
      ${svg.replace('<svg ', `<svg width="${icon}" height="${icon}" `)}
      <div style="font-weight:900;color:#C75300;font-size:${Math.round(icon * 0.22)}px">Tandoor Tycoon</div></div>`;
    await render(html, w, h, file);
  }
  fs.writeFileSync(path.join(RES, 'values/ic_launcher_background.xml'), '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#C75300</color>\n</resources>\n');
  await browser.close();
  console.log('android assets done');
})();
