// Acronym help for learners. On lesson and domain pages, every acronym from the official list is marked:
// the first use in each section or card is spelled out in place, e.g. "ARP (Address Resolution
// Protocol)", and every use shows a hover box (tap on phones) with the full name and meaning.
import { cert, FIRST } from './course.js';
let LIST = null, RX = null, MAP = null;
const SKIP = new Set(['A', 'AAAA', 'MX', 'NS', 'PTR', 'SOA', 'SRV', 'TXT', 'CNAME']); // DNS record types read as words
const NOGO = 'code,pre,button,svg,script,style,abbr,a,input,textarea,select,h1,.termbox,.term,.bar,.sf-s,.acx,.acr-tip,[data-noacr],.lp,.ex-lines,thead,.blocks';
const UNIT = '.ex-card,.cmpt,.cmpv,.fig,section,.wrap';
// The official list gives one meaning per acronym, but Network+ lessons use these two both ways.
const IN_LESSON = {
  STP: { not: ['1-5', '5-2'], full: ['STP', 'Spanning Tree Protocol', 'Blocks redundant switch links so frames cannot loop.'] },
  PDU: { only: ['1-1'], full: ['PDU', 'Protocol Data Unit', 'The name for data at a given layer: segment, packet, frame, bits.'] },
};
function meaning(k) {
  const o = FIRST && IN_LESSON[k], id = location.hash.replace('#obj-', '');
  return o && (o.only ? o.only.includes(id) : !o.not.includes(id)) ? o.full : MAP.get(k);
}
const seen = new WeakMap();
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

async function load() {
  if (LIST) return;
  LIST = (await cert.acronyms()).filter(a => a[0].length > 1 && !SKIP.has(a[0]));
  MAP = new Map(LIST.map(a => [a[0], a]));
  const keys = LIST.map(a => a[0].replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')).sort((x, y) => y.length - x.length);
  RX = new RegExp(`(?<![\\w/.-])(${keys.join('|')})(s?)(?![\\w/+-])`, 'g');
}

function mark(root, own) {
  const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => !n.nodeValue.trim() || n.parentElement.closest(NOGO) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
  for (const n of nodes) {
    const t = n.nodeValue; RX.lastIndex = 0; if (!RX.test(t)) continue; RX.lastIndex = 0;
    const unit = n.parentElement.closest(UNIT) || root; let s = own || seen.get(unit); if (!s) seen.set(unit, s = new Map());
    const told = new Set(), html = esc(t).replace(RX, (m, k, pl) => {
      const a = meaning(k); if (!a) return m;
      const first = !told.has(k) && !s.get(k)?.isConnected; told.add(k); // a figure that redraws spells it out again, so its size stays the same
      // Skip the spell-out when the full name is already written right next to it.
      const near = t.toLowerCase().includes(a[1].toLowerCase());
      return `<abbr class="acr" tabindex="0" data-acr="${esc(k)}">${k}${pl}</abbr>${first && !near ? `<span class="acx"> (${esc(a[1])})</span>` : ''}`;
    });
    // One inline wrapper, so grid and flex parents still see a single item.
    const span = document.createElement('span'); span.className = 'acw'; span.innerHTML = html; n.replaceWith(span);
    span.querySelectorAll('.acx').forEach(x => s.set(x.previousSibling.dataset.acr, x));
    span.querySelectorAll('.acr').forEach(x => { if (!s.has(x.dataset.acr)) s.set(x.dataset.acr, x); });
  }
}

/* The same for text that is only laid out to be measured. It does not count as a first use. */
export const spell = root => { if (RX && on()) mark(root, new Map()); };
const on = () => /^#(obj|dom)-/.test(location.hash);

// One shared hover box.
let tip;
function show(el) {
  const a = meaning(el.dataset.acr); if (!a) return;
  if (!tip) { tip = document.createElement('div'); tip.className = 'acr-tip'; tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
  tip.innerHTML = `<b>${esc(a[0])}</b><span>${esc(a[1])}</span>${a[2] ? `<p>${esc(a[2])}</p>` : ''}`;
  tip.classList.add('on');
  const r = el.getBoundingClientRect(), w = Math.min(300, innerWidth - 16);
  tip.style.width = w + 'px';
  const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
  const below = r.top < tip.offsetHeight + 16;
  tip.style.left = x + 'px'; tip.style.top = (below ? r.bottom + 8 : r.top - tip.offsetHeight - 8) + scrollY + 'px';
}
const hide = () => tip && tip.classList.remove('on');
document.addEventListener('mouseover', e => { const el = e.target.closest?.('abbr.acr'); if (el) show(el); else if (!e.target.closest?.('.acr-tip')) hide(); });
document.addEventListener('focusin', e => { const el = e.target.closest?.('abbr.acr'); if (el) show(el); });
document.addEventListener('click', e => { const el = e.target.closest?.('abbr.acr'); if (el) { e.stopPropagation(); show(el); } else hide(); }, true);
addEventListener('scroll', hide, { passive: true });

export async function initAcronyms() {
  await load();
  // Only what changed, and before the browser draws it, so the words never appear a frame late.
  const mo = new MutationObserver(list => {
    if (on()) for (const e of new Set(list.map(r => r.target))) if (e.isConnected && !e.closest(NOGO)) (e.closest('.wrap') ? [e] : e.querySelectorAll('.wrap')).forEach(x => mark(x));
    mo.takeRecords();
  });
  mo.observe(document.body, { childList: true, subtree: true });
  if (on()) document.querySelectorAll('.wrap').forEach(x => mark(x));
  document.dispatchEvent(new Event('spelled'));
}
