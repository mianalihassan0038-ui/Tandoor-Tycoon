// Minimal DOM helpers.
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v === false || v == null) continue;
    if (k === 'class') el.className = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) sk.startsWith('--') ? el.style.setProperty(sk, sv) : (el.style[sk] = sv);
    }
    else if (k.startsWith('on')) el.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k === 'html') el.innerHTML = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}

export function clear(el) {
  while (el.firstChild) el.removeChild(el.firstChild);
  return el;
}

export function fmt(n) {
  return n >= 10000 ? Math.round(n / 1000) + 'k' : String(n);
}

export function rewardText(r) {
  if (!r) return '';
  const parts = [];
  if (r.coins) parts.push(`🪙 ${r.coins}`);
  if (r.gems) parts.push(`💎 ${r.gems}`);
  if (r.stars) parts.push(`⭐ ${r.stars}`);
  const icons = { undo: '↩️', hint: '💡', kettle: '🫖', shuffle: '🔀', freeze: '🧊', time30: '⏱️' };
  for (const [k, v] of Object.entries(r.boosters || {})) parts.push(`${icons[k] || k} ×${v}`);
  if (r.card || r.cards) parts.push('🃏' + (r.cards ? ' ×' + r.cards : ''));
  return parts.join('  ');
}
