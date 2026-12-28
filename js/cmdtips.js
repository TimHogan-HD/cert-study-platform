// Explains a PowerShell command when a reader points at it, taps it, or reaches it with Tab: in lesson text, in code
// blocks, in the console's editor, and in the console page's list. A course brings the texts as `commands` in certs/index.js.
let MAP = null, moduleOf, tip, at = 0;
const NAME = /^[A-Z][A-Za-z]+-[A-Za-z]\w*/, CODE = 'code, .ps-c i.o, .ps .kq-ed pre i.o';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const entry = el => MAP.get((el.textContent.trim().match(NAME) || [''])[0].toLowerCase());

// The editor is a text box over its coloured copy, so a command there is found by where the pointer is.
function under({ target: t, clientX: x, clientY: y }) {
  if (!t.closest) return null;
  if (!t.matches('.ps .kq-ed textarea')) return t.closest(CODE);
  return [...t.parentElement.querySelectorAll('pre i.o')].find(i => [...i.getClientRects()].some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom));
}

function show(el) {
  const c = entry(el); if (!c) return hide();
  if (!tip) { tip = document.createElement('div'); tip.id = 'cmdtip'; tip.className = 'acr-tip cmd-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
  tip.innerHTML = `<b>${esc(c[0])}</b><p>${esc(c[1]).replace(/(?<!\w)-[A-Z]\w+/g, '<span>$&</span>')}</p><small>${esc(moduleOf(c[0]))}</small>`;
  tip.classList.add('on'); at = scrollY;
  const r = el.getClientRects()[0] || el.getBoundingClientRect(), w = Math.min(380, innerWidth - 16);
  tip.style.width = w + 'px';
  const below = r.top < tip.offsetHeight + 70;
  tip.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px';
  tip.style.top = (below ? el.getBoundingClientRect().bottom + 8 : r.top - tip.offsetHeight - 8) + scrollY + 'px';
}
const hide = () => tip?.classList.remove('on');

// Commands get a dotted line, so that a reader sees there is something to find.
function mark() {
  for (const el of document.querySelectorAll('.view code:not([data-cmd]), .view .ps-c i.o:not([data-cmd])')) {
    el.dataset.cmd = entry(el) ? 1 : 0;
    // Inside a button or an answer, a tap already does something else.
    if (el.dataset.cmd === '1' && !el.closest('button, a, label, summary')) { el.tabIndex = 0; el.setAttribute('aria-describedby', 'cmdtip'); }
  }
}

export async function initCommandTips(cert) {
  const m = await cert.commands();
  moduleOf = m.moduleOf; MAP = new Map(m.COMMANDS.flatMap(([, list]) => list).map(c => [c[0].toLowerCase(), c]));
  document.addEventListener('mousemove', e => { const el = under(e); if (el) show(el); else hide(); });
  document.addEventListener('focusin', e => { if (e.target.matches?.('[data-cmd="1"]')) show(e.target); else hide(); });
  document.addEventListener('click', e => { const el = under(e); if (el && !el.closest('button, a, label, summary')) show(el); else hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(); });
  addEventListener('scroll', () => { if (Math.abs(scrollY - at) > 40) hide(); }, { passive: true });
  let q = 0;
  new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; mark(); }); }).observe(document.querySelector('.view'), { childList: true, subtree: true });
  mark();
}
