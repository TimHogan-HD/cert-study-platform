// The packet analyzer: a packet list, the layers of one packet, and its bytes, in the order and with the words of
// Wireshark. It reads bytes only (packets.js), so any page can show a capture in it, live or ready-made.
import { readCapture, makeFilter, toPcap, FIELDS } from './packets.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const SHOWN = 800; // rows drawn at once
const QUICK = ['arp', 'icmp', 'dns', 'dhcp', 'http', 'tcp.flags.syn == 1'];
const GLOSS = { ARP: 'arp', ICMP: 'icmp', DNS: 'name', DHCP: 'name', UDP: 'name', HTTP: 'http', TCP: 'tcp' };
export const tint = (proto, bad) => (bad ? 'bad' : GLOSS[proto] || '');
/* The colour of a row. Wireshark greys the packets that only open or close a connection, so the ones with content stand out. */
const shade = p => (p.proto === 'TCP' && !p.bad && /\[(SYN|FIN)/.test(p.info) ? 'syn' : tint(p.proto, p.bad));

/* d: { title, head: HTML before the filter, path(no): [{ cable, from, to, src, dst, sip, dip, vlan, ttl, on }] for one packet on every
   cable, epoch: ms since 1970 of time 0, file: name of the saved capture, empty: text, clear(): clears, onFilter(text, packets),
   onPick(packet or undefined), quick: filters to offer,
   still: true for a ready-made capture, which starts at its first packet. A live list follows its newest one }
   It fills the height of its box. A chosen packet opens below the list, over its lower rows, so no row moves. */
export function mountAnalyzer(el, d) {
  let all = [], view = [], pick = null, sel = null, filter = '', good = makeFilter(''), per = 16;
  const shut = new Set(['Ethernet II', '802.1Q Virtual LAN']); // layers that start closed; the reader's choice is kept from packet to packet
  el.innerHTML = `<div class="pa none" role="group" aria-label="${esc(d.title)}">
<div class="pa-f">${d.head || ''}<input type="text" placeholder="Filter, for example ip.addr == 192.168.20.10" aria-label="Display filter" autocomplete="off" autocapitalize="off" spellcheck="false"><button class="btn" data-a="nofilter" disabled>Clear filter</button></div>
<div class="pa-h" role="status"></div>
<div class="pa-m"><div class="pa-l" tabindex="0" role="listbox" aria-label="Packets"></div>
<div class="pa-o" hidden><div class="pa-v"><b></b>${d.path ? '<div class="seg" role="group" aria-label="Packet view"><button class="on" data-v="in" aria-pressed="true">Layers and bytes</button><button data-v="path" aria-pressed="false">On every cable</button></div>' : ''}<button class="btn sm" data-a="by">Filter by this</button><button class="pa-x" data-a="close" aria-label="Close this packet" title="Close (Esc)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>
<div class="pa-d"><div class="pa-t" aria-label="Layers of the packet"></div><div class="pa-b"><pre tabindex="0" aria-label="Bytes of the packet"></pre></div></div>${d.path ? '<div class="pa-p"></div>' : ''}</div></div>
<div class="pa-n"><span></span>${d.clear ? '<button class="btn sm" data-a="clear">Clear packets</button>' : ''}<button class="btn sm" data-a="save">Save for Wireshark</button></div></div>`;
  const $ = s => el.querySelector(s), box = $('.pa-f input'), list = $('.pa-l'), tree = $('.pa-t'), dump = $('.pa-b pre');

  // ---------- the list ----------
  const line = p => `<div class="pa-r ${shade(p)}${p.no === pick ? ' on' : ''}" role="option" aria-selected="${p.no === pick}" data-no="${p.no}"><i>${p.no}</i><i>${p.rel.toFixed(6)}</i><span>${esc(p.src)}</span><span>${esc(p.dst)}</span><b>${p.proto}</b><i>${p.len}</i><em>${esc(p.info)}</em></div>`;
  function rows(stay) {
    view = all.filter(p => good.test(p)); const end = list.scrollHeight - list.scrollTop - list.clientHeight < 30;
    list.innerHTML = `<div class="pa-r hd" aria-hidden="true"><i>No.</i><i>Time</i><span>Source</span><span>Destination</span><b>Protocol</b><i>Len</i><em>Info</em></div>${view.slice(-SHOWN).map(line).join('') || `<p>${all.length ? 'No packet passes this filter.' : esc(d.empty || 'No packets yet.')}</p>`}`;
    status();
    $('[data-a=save]').disabled = !view.length; if (d.clear) $('[data-a=clear]').disabled = !all.length;
    if (!stay && end && !d.still) list.scrollTop = list.scrollHeight;
  }
  const toRow = () => { const r = list.querySelector('.on'); if (r) { const top = r.offsetTop - list.querySelector('.hd').offsetHeight; if (top < list.scrollTop) list.scrollTop = top; else if (r.offsetTop + r.offsetHeight > list.scrollTop + room()) list.scrollTop = r.offsetTop + r.offsetHeight - room(); } };
  const room = () => list.clientHeight - ($('.pa-o').hidden || getComputedStyle($('.pa-o')).position !== 'absolute' ? 0 : $('.pa-o').offsetHeight - 1); // the part of the list that is in sight
  const close = () => { choose(null); list.focus({ preventScroll: true }); };
  function choose(no) {
    pick = no; const p = all.find(x => x.no === no);
    list.querySelectorAll('[data-no]').forEach(r => { const on = +r.dataset.no === no; r.classList.toggle('on', on); r.setAttribute('aria-selected', on); });
    sel = null; detail(p); path(p); if (p) toRow(); d.onPick?.(p);
  }

  // ---------- one packet ----------
  function detail(p) {
    $('.pa').classList.toggle('none', !p); $('.pa-o').hidden = !p;
    if (!p) { tree.textContent = dump.textContent = ''; return status(); }
    $('.pa-v b').textContent = `Packet ${p.no}`;
    tree.innerHTML = `<div class="pa-y" data-l="-1"><span>Frame ${p.no}: ${p.len} bytes on wire</span></div>` + p.layers.map((l, i) => { const open = !shut.has(l.name); return `<button class="pa-y" data-l="${i}" aria-expanded="${open}"><span><b>${esc(l.name)}</b>${l.sum ? `, ${esc(l.sum)}` : ''}</span></button><div class="pa-k"${open ? '' : ' hidden'}>${l.rows.map((r, j) => `<button data-r="${i},${j}">${esc(r.t)}</button>`).join('')}</div>`; }).join('');
    bytes(p); status();
  }
  function bytes(p) {
    const on = sel ? [sel.at, sel.at + sel.len] : null, layer = i => p.layers.reduce((a, l, k) => (i >= l.at && i < l.at + l.len ? k : a), -1), out = [];
    const mark = (i, t) => `<u data-b="${i}" class="y${layer(i) % 2 ? 1 : 0}${on && i >= on[0] && i < on[1] ? ' on' : ''}">${t}</u>`;
    for (let r = 0; r < p.bytes.length; r += per) {
      const ix = Array.from({ length: per }, (_, k) => r + k);
      out.push(`<i>${r.toString(16).padStart(4, '0')}</i>  ${ix.map((i, k) => (k === 8 ? ' ' : '') + (i < p.bytes.length ? mark(i, p.bytes[i].toString(16).padStart(2, '0')) : '  ')).join(' ')}  ${ix.map(i => (i < p.bytes.length ? mark(i, p.bytes[i] > 32 && p.bytes[i] < 127 ? esc(String.fromCharCode(p.bytes[i])) : '·') : '')).join('')}`);
    }
    dump.innerHTML = out.join('\n');
  }
  /* The line at the bottom: what the chosen field is, or how many packets there are. */
  function status() {
    const s = $('.pa-n span'); $('[data-a=by]').disabled = !sel?.k;
    s.innerHTML = sel ? `${sel.k ? `<code>${esc(sel.k)}</code> ${esc(FIELDS[sel.k] || '')}. ` : ''}${sel.len === 1 ? `Byte ${sel.at}` : `Bytes ${sel.at} to ${sel.at + sel.len - 1}`}` : `${many(all.length, 'packet')}${filter ? `, ${view.length} shown` : ''}${view.length > SHOWN ? `. The last ${SHOWN} are listed.` : ''}${view.length ? pick ? '. Tap a line to see its bytes, or a byte to see its line.' : '. Tap one to open it.' : ''}`;
  }
  function field(i, j, scroll) {
    const p = all.find(x => x.no === pick); sel = p.layers[i].rows[j].len === undefined ? null : p.layers[i].rows[j];
    tree.querySelectorAll('[data-r]').forEach(b => b.classList.toggle('on', !!sel && b.dataset.r === `${i},${j}`));
    bytes(p); status(); const t = scroll ? tree.querySelector('.on') : dump.querySelector('.on'), b = scroll ? tree : $('.pa-b'); if (t) { const a = t.getBoundingClientRect(), c = b.getBoundingClientRect(); if (a.top < c.top || a.bottom > c.bottom) b.scrollTop += a.top - c.top - 40; }
  }
  // The same packet on every cable it crossed: what a switch and a router change in it, and what stays.
  function path(p) {
    const at = $('.pa-p'); if (!at) return; const a = p ? d.path(p.no) : [];
    if (!a.length) { at.innerHTML = ''; return; }
    const nat = a.some(x => x.sip !== a[0].sip || x.dip !== a[0].dip); // the addresses are shown when a router translated them
    const cell = (k, v, was) => `<td data-k="${k}"${was !== undefined && was !== v ? ' class="ch"' : ''}>${esc(v)}</td>`;
    at.innerHTML = `<div class="scroll"><table class="t"><thead><tr><th>Cable</th><th>From MAC</th><th>To MAC</th>${nat ? '<th>From address</th><th>To address</th>' : ''}<th>VLAN tag</th><th>TTL</th></tr></thead><tbody>${a.map((x, i) => { const w = a[i - 1] || {}; return `<tr${x.on ? ' class="here"' : ''}><td data-k="Cable"><button data-c="${esc(x.cable)}" data-p="${x.no}">${esc(x.from)} → ${esc(x.to)}</button></td>${cell('From MAC', x.src, w.src)}${cell('To MAC', x.dst, w.dst)}${nat ? cell('From address', x.sip, w.sip) + cell('To address', x.dip, w.dip) : ''}${cell('VLAN tag', x.vlan || 'none', i ? w.vlan || 'none' : undefined)}${cell('TTL', x.ttl ?? 'none', i ? w.ttl ?? 'none' : undefined)}</tr>`; }).join('')}</tbody></table></div><p>${nat ? 'Coloured cells changed on the way. The router translated an address (NAT): inside it is private, and on the internet it is public. It also writes new MAC addresses and takes 1 off the TTL.' : a.some((x, i) => i && x.ttl < a[i - 1].ttl) ? 'Coloured cells changed on the way. A switch only adds or removes the VLAN tag. The router writes new MAC addresses and takes 1 off the TTL.' : a.length > 1 ? 'Coloured cells changed on the way. Switches pass the addresses on as they are.' : 'It crossed one cable.'}</p>`;
  }

  // ---------- the filter ----------
  function hint() {
    const h = $('.pa-h'), word = box.value.match(/([a-z][\w.]*)$/i)?.[1]?.toLowerCase(), near = word ? Object.keys(FIELDS).filter(k => k !== word && k.startsWith(word)).slice(0, 5) : [];
    const chips = (a, k) => a.map(x => `<button class="chip" data-${k}="${esc(x)}"${FIELDS[x] ? ` title="${esc(FIELDS[x])}"` : ''}>${esc(x)}</button>`).join('');
    h.className = `pa-h${good.error && !near.length ? ' bad' : ''}`;
    h.innerHTML = near.length ? chips(near, 'w') : good.error ? esc(good.error) : chips(d.quick || QUICK, 'q');
  }
  function apply(text, typed) {
    if (!typed) box.value = text; const f = makeFilter(text); filter = f.error ? filter : text.trim(); good = f.error ? { test: good.test, error: f.error } : f;
    box.classList.toggle('bad', !!f.error); box.classList.toggle('good', !f.error && !!text.trim()); $('[data-a=nofilter]').disabled = !text;
    if (!f.error) { rows(true); if (pick && !view.some(p => p.no === pick)) { pick = null; detail(); path(); d.onPick?.(); } else if (!pick) detail(); d.onFilter?.(filter, view); }
    hint();
  }
  box.oninput = () => apply(box.value, true);

  // ---------- presses ----------
  el.addEventListener('click', e => {
    const b = e.target.closest('button,[data-no],[data-b]'); if (!b || !el.contains(b)) return; const s = b.dataset;
    if (s.v) { $('.pa').classList.toggle('way', s.v === 'path'); el.querySelectorAll('[data-v]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }
    else if (s.no) { if (+s.no === pick) return close(); choose(+s.no); list.focus({ preventScroll: true }); }
    else if (s.r) field(...s.r.split(',').map(Number));
    else if (s.l >= 0) { const p = all.find(x => x.no === pick), n = p.layers[s.l].name, k = b.nextElementSibling, open = k.hidden; k.hidden = !open; b.setAttribute('aria-expanded', open); open ? shut.delete(n) : shut.add(n); }
    else if (s.b) { // the smallest field that holds this byte
      const p = all.find(x => x.no === pick); let best = null; p.layers.forEach((l, i) => l.rows.forEach((r, j) => { if (r.len && +s.b >= r.at && +s.b < r.at + r.len && (!best || r.len < best[2])) best = [i, j, r.len]; }));
      if (!best) return; const y = tree.querySelector(`[data-l="${best[0]}"]`); if (y.getAttribute('aria-expanded') === 'false') { y.setAttribute('aria-expanded', true); y.nextElementSibling.hidden = false; shut.delete(p.layers[best[0]].name); } field(best[0], best[1], true);
    } else if (s.q) apply(s.q); else if (s.w) { apply(box.value.replace(/[a-z][\w.]*$/i, s.w)); box.focus(); }
    else if (s.c) d.goTo(s.c, +s.p);
    else if (s.a === 'nofilter') { apply(''); box.focus({ preventScroll: true }); }
    else if (s.a === 'by' && sel) apply(`${sel.k} == ${typeof sel.v === 'string' && !/^[\d.:a-f]+$/i.test(sel.v) ? JSON.stringify(sel.v) : sel.v}`);
    else if (s.a === 'close') close();
    else if (s.a === 'clear') d.clear();
    else if (s.a === 'save') { const u = URL.createObjectURL(new Blob([toPcap(view.map(p => ({ t: (d.epoch || 0) / 1000 + p.t, bytes: p.bytes })))], { type: 'application/vnd.tcpdump.pcap' })); Object.assign(document.createElement('a'), { href: u, download: d.file || 'capture.pcap' }).click(); setTimeout(() => URL.revokeObjectURL(u), 5000); }
  });
  list.addEventListener('keydown', e => {
    const step = { ArrowDown: 1, ArrowUp: -1, PageDown: 10, PageUp: -10 }[e.key]; if (!step || !view.length) return;
    e.preventDefault(); const at = view.findIndex(p => p.no === pick); choose(view[Math.max(0, Math.min(view.length - 1, at < 0 ? 0 : at + step))].no);
  });
  el.addEventListener('keydown', e => { if (e.key === 'Escape' && pick) { e.stopPropagation(); close(); } });
  const fit = () => { const n = $('.pa-b').clientWidth < 520 ? 8 : 16; if (n !== per) { per = n; const p = all.find(x => x.no === pick); if (p) bytes(p); } };
  new ResizeObserver(fit).observe($('.pa-b'));
  hint(); rows(); detail(); path();
  return {
    /* frames: [{ no, t, bytes }], in order. Keeps the chosen packet when it is still there. */
    set(frames) { const t0 = frames[0]?.t || 0; all = readCapture(frames); all.forEach(p => { p.rel = p.t - t0; }); if (!all.some(p => p.no === pick)) { pick = null; rows(); detail(); path(); } else { rows(); path(all.find(p => p.no === pick)); } if (filter) d.onFilter?.(filter, view); },
    /* After the analyzer was hidden: the list is back at the chosen packet, or at the newest one. */
    shown() { if (pick) toRow(); else list.scrollTop = list.scrollHeight; },
    choose, filter: apply, get packets() { return all; },
  };
}
