// Small helpers shared by the figures of lessons 1.1a to 1.1e.
// The store needs a page, and tools/check.js reads lessons without one, so it is loaded only when something is saved.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const head = (cls, title, hint = '') => `<div class="fig ${cls}"><div class="bar"><b>${esc(title)}</b>${hint ? `<span class="hintx">${esc(hint)}</span>` : ''}</div>`;
// A row of choices. on() marks the chosen one.
export const seg = (key, label, opts) => `<div class="seg l11-seg" role="group" aria-label="${esc(label)}">${opts.map(([v, t]) => `<button type="button" data-k="${key}" data-v="${esc(v)}">${esc(t)}</button>`).join('')}</div>`;
export const mark = (el, key, value, off = false) => el.querySelectorAll(`[data-k="${key}"]`).forEach(b => { const on = b.dataset.v === value; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.disabled = off; });
export const say = (el, kind, h, t) => { const m = el.querySelector('.kq-msg'); m.className = `kq-msg ${kind}`; m.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
export const foot = (end, extra = '') => `<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button>${extra}</div><div class="kq-msg" role="status"></div>${end ? `<div class="cap">${end}</div>` : ''}</div>`;
export const save = id => import('../../js/store.js').then(({ store }) => { if (!store.get().labs[id]) store.set(s => { s.labs[id] = Date.now(); }); });
