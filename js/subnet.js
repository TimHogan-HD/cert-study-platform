// Subnetting tools: live calculator with bit view, drills with worked steps, VLSM planner.
import { ip2n, n2ip, pmask, isIp } from './net/ip.js';
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fig = (title, extra = '') => `<div class="fig"><div class="bar"><b>${esc(title)}</b>${extra}</div>`;
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];

export function info(ipn, p) {
  const m = pmask(p), net = (ipn & m) >>> 0, bc = (net | (~m >>> 0)) >>> 0, size = 2 ** (32 - p);
  const usable = p === 32 ? 1 : p === 31 ? 2 : size - 2;
  const first = p >= 31 ? net : net + 1, last = p >= 31 ? bc : bc - 1;
  const o1 = ipn >>> 24;
  const cls = o1 < 128 ? 'A' : o1 < 192 ? 'B' : o1 < 224 ? 'C' : o1 < 240 ? 'D (multicast)' : 'E (reserved)';
  const inR = (n, pp) => ((ipn & pmask(pp)) >>> 0) === ip2n(n);
  const type = inR('10.0.0.0', 8) || inR('172.16.0.0', 12) || inR('192.168.0.0', 16) ? 'Private (RFC 1918)' : inR('127.0.0.0', 8) ? 'Loopback' : inR('169.254.0.0', 16) ? 'APIPA (link-local)' : inR('100.64.0.0', 10) ? 'Carrier-grade NAT (RFC 6598)' : inR('0.0.0.0', 8) ? '"This network" (0.0.0.0/8)' : o1 >= 224 && o1 < 240 ? 'Multicast' : o1 >= 240 ? 'Reserved' : 'Public';
  const oct = p === 32 ? 3 : Math.min(3, Math.floor(p / 8)), mo = (m >>> (24 - oct * 8)) & 255, block = 256 - mo;
  return { net, bc, first, last, usable, size, mask: n2ip(m), wild: n2ip(~m >>> 0), cls, type, oct, block, mo };
}
const defMask = ipn => { const o = ipn >>> 24; return o < 128 ? 8 : o < 192 ? 16 : o < 224 ? 24 : null; };

// Calculator with live bit view.
export function calc(el, d = {}) {
  let ipn = ip2n(d.ip || '192.168.10.77'), p = d.p ?? 26;
  el.innerHTML = fig(d.title || 'Subnet calculator', '<span class="hintx">Type, drag the prefix, or click a bit</span>') + `<div class="sc"><div class="sc-in"><input type="text" class="sc-ip" spellcheck="false" aria-label="IP address and prefix" value="${n2ip(ipn)}/${p}"><label class="sc-pl">/<b></b></label><input type="range" min="0" max="32" value="${p}" aria-label="Prefix length"></div><div class="sc-bits"></div><div class="sc-res"></div><div class="sc-how"></div></div></div>`;
  const inp = el.querySelector('.sc-ip'), rng = el.querySelector('input[type=range]');
  function parse(v) {
    const m = v.trim().match(/^(\d+\.\d+\.\d+\.\d+)\s*(?:\/\s*(\d{1,2})|\s+(\d+\.\d+\.\d+\.\d+))?$/);
    if (!m || !isIp(m[1])) return false;
    let np = p; if (m[2] !== undefined) { if (+m[2] > 32) return false; np = +m[2]; } else if (m[3]) { if (!isIp(m[3])) return false; const mm = ip2n(m[3]); let k = 0; while (k < 32 && (mm & (0x80000000 >>> k))) k++; if ((pmask(k) >>> 0) !== mm) return false; np = k; }
    ipn = ip2n(m[1]); p = np; return true;
  }
  function draw(from) {
    const I = info(ipn, p);
    if (from !== 'inp') inp.value = `${n2ip(ipn)}/${p}`;
    rng.value = p; el.querySelector('.sc-pl b').textContent = p;
    let bits = '';
    for (let o = 0; o < 4; o++) {
      bits += `<div class="oct"><div class="ob">`;
      for (let b = 0; b < 8; b++) { const i = o * 8 + b, v = (ipn >>> (31 - i)) & 1; bits += `<button class="bit ${i < p ? 'n' : 'h'}" data-i="${i}" aria-label="bit ${i + 1}, ${v}">${v}</button>`; }
      bits += `</div><div class="od">${(ipn >>> (24 - o * 8)) & 255}</div><div class="om">${(pmask(p) >>> (24 - o * 8)) & 255}</div></div>`;
    }
    el.querySelector('.sc-bits').innerHTML = `<div class="olab"><span>bits</span><span>address</span><span>mask</span></div>${bits}`;
    const row = (k, v, c = '') => `<div class="${c}"><span>${k}</span><b>${v}</b></div>`;
    el.querySelector('.sc-res').innerHTML = row('Network', n2ip(I.net) + '/' + p, 'hl') + row('Broadcast', p >= 31 ? 'none' : n2ip(I.bc)) + row('First host', n2ip(I.first)) + row('Last host', n2ip(I.last)) + row('Usable hosts', I.usable.toLocaleString(), 'hl') + row('Mask', I.mask) + row('Wildcard', I.wild) + row('Class', I.cls) + row('Type', I.type);
    const dm = defMask(ipn);
    el.querySelector('.sc-how').innerHTML = p === 32 ? 'A /32 is a single host route.' : p === 31 ? 'A /31 has two addresses and no broadcast. Used on point-to-point links (RFC 3021).' :
      `<b>Shortcut:</b> the interesting octet is octet ${I.oct + 1} (mask ${I.mo}). Block size = 256 &minus; ${I.mo} = <b>${I.block}</b>. Subnets in that octet start at 0, ${I.block}, ${I.block * 2}, ${I.block * 3}... This address falls in the one starting at <b>${(I.net >>> (24 - I.oct * 8)) & 255}</b>. Host bits: ${32 - p}, so 2<sup>${32 - p}</sup> &minus; 2 = ${I.usable.toLocaleString()} hosts.${dm && p > dm ? ` Borrowed ${p - dm} bits from the class ${I.cls[0]} default /${dm}: ${2 ** (p - dm)} subnets.` : ''}`;
    el.querySelectorAll('.bit').forEach(b => b.onclick = () => { ipn = (ipn ^ (0x80000000 >>> +b.dataset.i)) >>> 0; draw(); });
  }
  inp.oninput = () => { if (parse(inp.value)) { inp.classList.remove('bad'); draw('inp'); } else inp.classList.add('bad'); };
  rng.oninput = () => { p = +rng.value; draw(); };
  draw();
}

// Drill: full subnet problems or quick-fire questions, with worked steps.
function genProblem() {
  const p = pick([17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 26, 27, 27, 28, 28, 29, 29, 30, 30]);
  const base = pick([[10, rnd(0, 255)], [172, rnd(16, 31)], [192, 168]]);
  const ipn = ip2n(`${base[0]}.${base[1]}.${rnd(0, 255)}.${rnd(1, 254)}`);
  return { ipn, p, I: info(ipn, p) };
}
function steps(P) {
  const { I, p, ipn } = P, o = I.oct, val = (ipn >>> (24 - o * 8)) & 255, start = (I.net >>> (24 - o * 8)) & 255, oc = ['first', 'second', 'third', 'fourth'][o];
  return [
    `/${p} = mask <b>${I.mask}</b>. The interesting octet is the ${oc} (the last one that is not 255): <b>${I.mo}</b>.`,
    `Block size = 256 &minus; ${I.mo} = <b>${I.block}</b>. Subnets in the ${oc} octet go 0, ${I.block}, ${I.block * 2}, ${I.block * 3}...`,
    `The address has <b>${val}</b> in that octet. The largest multiple of ${I.block} at or below ${val} is <b>${start}</b>, so the network is <b>${n2ip(I.net)}</b>.`,
    `The next subnet starts at ${start + I.block > 255 ? 'the next octet' : start + I.block}. One less is the broadcast: <b>${n2ip(I.bc)}</b>.`,
    `Hosts are everything between: <b>${n2ip(I.first)}</b> to <b>${n2ip(I.last)}</b>. ${32 - p} host bits: 2<sup>${32 - p}</sup> &minus; 2 = <b>${I.usable.toLocaleString()}</b>.`,
  ];
}
function genQuick() {
  const t = rnd(0, 5), p = rnd(17, 30);
  const opts = (right, wrong) => { const s = new Set([String(right)]); for (const w of wrong) { if (s.size >= 4) break; s.add(String(w)); } return { o: [...s].sort(() => Math.random() - .5), a: String(right) }; };
  if (t === 0) { const r = n2ip(pmask(p)); return { q: `What is the mask for /${p}?`, ...opts(r, [n2ip(pmask(p - 1)), n2ip(pmask(p + 1)), n2ip(pmask(p - 8 > 0 ? p - 8 : p + 2))]) }; }
  if (t === 1) return { q: `What prefix is ${n2ip(pmask(p))}?`, ...opts('/' + p, ['/' + (p - 1), '/' + (p + 1), '/' + (p + 2)]) };
  if (t === 2) { const h = 2 ** (32 - p) - 2; return { q: `Usable hosts in a /${p}?`, ...opts(h.toLocaleString(), [(h + 2).toLocaleString(), (2 ** (31 - p) - 2).toLocaleString(), (2 ** (33 - p) - 2).toLocaleString()]) }; }
  if (t === 3) { const need = rnd(3, 1000); let pp = 30; while (2 ** (32 - pp) - 2 < need) pp--; return { q: `Smallest subnet for ${need} hosts?`, ...opts('/' + pp, ['/' + (pp + 1), '/' + (pp - 1), '/' + (pp - 2)]) }; }
  if (t === 4) { const P = genProblem(); return { q: `Which network contains ${n2ip(P.ipn)}/${P.p}?`, ...opts(n2ip(P.I.net), [n2ip((P.I.net + P.I.size) >>> 0), n2ip((P.I.net - P.I.size) >>> 0), n2ip((P.I.net + P.I.size * 2) >>> 0)]) }; }
  const P = genProblem(); return { q: `Broadcast address of ${n2ip(P.ipn)}/${P.p}?`, ...opts(n2ip(P.I.bc), [n2ip((P.I.bc + P.I.size) >>> 0), n2ip((P.I.bc - 1) >>> 0), n2ip(P.I.net)]) };
}
export function drill(el) {
  let mode = 'full', P = genProblem(), shown = false, checked = false, Q = genQuick(), qa = null, streak = 0;
  const fields = [['net', 'Network'], ['bc', 'Broadcast'], ['first', 'First host'], ['last', 'Last host'], ['usable', 'Usable hosts']];
  const right = { net: () => n2ip(P.I.net), bc: () => n2ip(P.I.bc), first: () => n2ip(P.I.first), last: () => n2ip(P.I.last), usable: () => String(P.I.usable) };
  function draw() {
    const s = store.get().subnet || { n: 0, ok: 0 };
    const bar = `<div class="seg"><button data-m="full" class="${mode === 'full' ? 'on' : ''}">Full problem</button><button data-m="quick" class="${mode === 'quick' ? 'on' : ''}">Quick fire</button></div><span class="hintx">${s.ok}/${s.n} right · streak ${streak}</span>`;
    if (mode === 'full') {
      el.innerHTML = fig('Subnet drill', bar) + `<div class="sd"><div class="sd-q">Host <code>${n2ip(P.ipn)}/${P.p}</code></div><div class="sd-f">${fields.map(([k, l]) => `<label><span>${l}</span><input data-k="${k}" type="text" inputmode="decimal" spellcheck="false" autocomplete="off" class="${checked ? (norm(el._v?.[k]) === right[k]() ? 'ok' : 'bad') : ''}" value="${esc(el._v?.[k] || '')}">${checked && norm(el._v?.[k]) !== right[k]() ? `<em>${right[k]()}</em>` : ''}</label>`).join('')}</div>
      <div class="sbar"><button class="btn sm" data-a="steps">${shown ? 'Hide' : 'Show'} the steps</button><span style="flex:1"></span><button class="btn sm" data-a="new">New problem</button><button class="btn sm pri" data-a="check">${checked ? 'Next' : 'Check'}</button></div>${shown ? `<ol class="sd-steps">${steps(P).map(x => `<li>${x}</li>`).join('')}</ol>` : ''}</div></div>`;
      el.querySelectorAll('[data-k]').forEach(i => i.oninput = () => { el._v = el._v || {}; el._v[i.dataset.k] = i.value; });
      el.querySelectorAll('[data-k]').forEach(i => i.onkeydown = e => { if (e.key === 'Enter') el.querySelector('[data-a=check]').click(); });
      el.querySelector('[data-a=steps]').onclick = () => { shown = !shown; draw(); };
      el.querySelector('[data-a=new]').onclick = () => { P = genProblem(); el._v = {}; shown = false; checked = false; draw(); };
      el.querySelector('[data-a=check]').onclick = () => {
        if (checked) { P = genProblem(); el._v = {}; shown = false; checked = false; draw(); el.querySelector('[data-k]').focus(); return; }
        checked = true; const all = fields.every(([k]) => norm(el._v?.[k]) === right[k]());
        streak = all ? streak + 1 : 0; if (!all) shown = true;
        store.set(st => { st.subnet = st.subnet || { n: 0, ok: 0 }; st.subnet.n++; if (all) st.subnet.ok++; });
        draw();
      };
    } else {
      el.innerHTML = fig('Subnet drill', bar) + `<div class="pk2"><div class="pk-q">${Q.q}</div><div class="pk-o">${Q.o.map(o => `<button class="chip big ${qa ? (o === Q.a ? 'ok' : o === qa ? 'bad' : '') : ''}" data-o="${esc(o)}" ${qa ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div><div class="pk-f">${qa ? `${qa === Q.a ? '<b style="color:var(--ok)">Yes.</b>' : `<b style="color:var(--bad)">No.</b> It is ${esc(Q.a)}.`} <button class="btn sm" data-a="next" data-grow="ok">Next</button>` : ''}</div></div></div>`;
      el.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { qa = b.dataset.o; streak = qa === Q.a ? streak + 1 : 0; store.set(st => { st.subnet = st.subnet || { n: 0, ok: 0 }; st.subnet.n++; if (qa === Q.a) st.subnet.ok++; }); draw(); el.querySelector('[data-a=next]')?.focus(); });
      el.querySelector('[data-a=next]')?.addEventListener('click', () => { Q = genQuick(); qa = null; draw(); });
    }
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; draw(); });
  }
  const norm = v => String(v || '').trim().replace(/,/g, '');
  draw();
}

// VLSM planner: biggest subnet first, aligned on its block size.
export function vlsm(el, d = {}) {
  let base = d.base || '192.168.50.0/24';
  let rows = (d.rows || [['Sales', 60], ['Engineering', 28], ['Voice', 12], ['Printers', 5], ['WAN link A', 2], ['WAN link B', 2]]).map(r => [...r]);
  function plan() {
    const m = base.match(/^(\d+\.\d+\.\d+\.\d+)\/(\d+)$/); if (!m || !isIp(m[1]) || +m[2] > 30) return { err: 'Enter the base network as a.b.c.d/nn.' };
    const bp = +m[2], bnet = (ip2n(m[1]) & pmask(bp)) >>> 0, bsize = 2 ** (32 - bp);
    let cur = bnet; const out = [];
    const sorted = rows.map((r, i) => ({ name: r[0], need: +r[1] || 0, i })).filter(r => r.need > 0).sort((a, b) => b.need - a.need);
    for (const r of sorted) {
      let p = 30; while (p > 0 && 2 ** (32 - p) - 2 < r.need) p--;
      const size = 2 ** (32 - p); cur = Math.ceil(cur / size) * size;
      if (cur + size > bnet + bsize) return { err: `Out of space at "${r.name}". ${base} cannot hold these subnets.`, out, bnet, bsize };
      out.push({ ...r, p, net: cur, size, usable: size - 2 }); cur += size;
    }
    return { out, bnet, bsize, used: cur - bnet };
  }
  function draw() {
    const R = plan();
    const cols = ['#3451d1', '#0e9f8e', '#d4890b', '#8e4ec6', '#c8333b', '#1a7f4b', '#b0568a', '#2b8ac6'];
    el.innerHTML = fig(d.title || 'VLSM planner', '<span class="hintx">Edit the needs; the plan updates live</span>') + `<div class="vl"><div class="vl-in"><label>Base network <input class="vl-base" value="${esc(base)}" spellcheck="false"></label></div>
    <div class="vl-rows" data-grow="ok">${rows.map((r, i) => `<div class="vl-r"><input data-n="${i}" value="${esc(r[0])}" aria-label="Subnet name"><input data-h="${i}" type="number" min="1" value="${r[1]}" aria-label="Hosts needed"><button class="btn sm" data-x="${i}" aria-label="Remove">&times;</button></div>`).join('')}<button class="btn sm" data-a="add">Add subnet</button></div>
    ${R.out ? `<div class="vl-bar">${R.out.map((s, k) => `<i style="left:${(s.net - R.bnet) / R.bsize * 100}%;width:${s.size / R.bsize * 100}%;background:${cols[k % cols.length]}" title="${esc(s.name)} ${n2ip(s.net)}/${s.p}"></i>`).join('')}</div><div class="hintx" style="padding:4px 0 8px">${R.err ? '' : `${R.used} of ${R.bsize} addresses allocated (${Math.round(R.used / R.bsize * 100)}%). The rest is free for growth.`}</div>
    <div class="scroll"><table class="t"><thead><tr><th>Subnet</th><th class="num">Need</th><th>Network</th><th>Usable range</th><th>Broadcast</th><th class="num">Usable</th></tr></thead><tbody>${R.out.map((s, k) => `<tr><td><span class="vdot" style="background:${cols[k % cols.length]}"></span>${esc(s.name)}</td><td class="num">${s.need}</td><td><code>${n2ip(s.net)}/${s.p}</code></td><td><code>${n2ip(s.net + 1)} - ${n2ip(s.net + s.size - 2)}</code></td><td><code>${n2ip(s.net + s.size - 1)}</code></td><td class="num">${s.usable}</td></tr>`).join('')}</tbody></table></div>` : ''}
    ${R.err ? `<div class="callout trap"><b>Does not fit</b>${esc(R.err)}</div>` : ''}</div><div class="cap">Largest first, each on a boundary of its own size. That order is what keeps VLSM from overlapping.</div></div>`;
    const keep = (sel) => { const a = document.activeElement; return a && el.contains(a) ? [a.dataset.n ?? a.dataset.h ?? 'b', a.dataset.n !== undefined ? 'n' : a.dataset.h !== undefined ? 'h' : 'b', a.selectionStart] : null; };
    const refocus = f => { if (!f) return; const t = f[1] === 'b' ? el.querySelector('.vl-base') : el.querySelector(`[data-${f[1]}="${f[0]}"]`); if (t) { t.focus(); try { t.setSelectionRange(f[2], f[2]); } catch (e) { } } };
    el.querySelector('.vl-base').oninput = e => { const f = keep(); base = e.target.value.trim(); draw(); refocus(f); };
    el.querySelectorAll('[data-n]').forEach(i => i.oninput = () => { const f = keep(); rows[+i.dataset.n][0] = i.value; draw(); refocus(f); });
    el.querySelectorAll('[data-h]').forEach(i => i.oninput = () => { const f = keep(); rows[+i.dataset.h][1] = +i.value; draw(); refocus(f); });
    el.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { rows.splice(+b.dataset.x, 1); draw(); });
    el.querySelector('[data-a=add]').onclick = () => { rows.push(['New', 10]); draw(); };
  }
  draw();
}


// ---------- Every type of subnetting question: method, worked example, and practice ----------
// Each type: gen() -> { q (html), f: [{ l, a: [accepted], ph, choices? }], st: [steps html] }.
const P2 = n => 2 ** n;
const rndP = (a, b) => { let p; do p = rnd(a, b); while (p % 8 === 0); return p; }; // skip /8, /16, /24 where no octet is split
const mk = p => n2ip(pmask(p));
const octOf = p => p >= 24 ? 3 : p >= 16 ? 2 : p >= 8 ? 1 : 0; // the "interesting" octet
const magic = p => 256 - ((pmask(p) >>> (24 - octOf(p) * 8)) & 255);
const randHost = p => { const o = pick([10, 172, 192]); const base = o === 10 ? ip2n(`10.${rnd(0, 255)}.${rnd(0, 255)}.${rnd(0, 255)}`) : o === 172 ? ip2n(`172.${rnd(16, 31)}.${rnd(0, 255)}.${rnd(0, 255)}`) : ip2n(`192.168.${rnd(0, 255)}.${rnd(0, 255)}`); const I = info(base, p); return I.first === I.last ? base : I.first + rnd(0, Math.max(0, I.last - I.first)); };
const code = s => `<code>${esc(s)}</code>`;
const TYPES = [
  {
    id: 'range', title: 'Network, broadcast, and usable range',
    ask: 'What is the network address, broadcast address, or first and last usable host for 172.16.45.130/20?',
    method: ['Find the interesting octet: the one where the mask is not 255 or 0.', 'Block size (magic number) = 256 minus the mask value in that octet.', 'Network = the multiple of the block size at or below the address in that octet. Octets to the right become 0.', 'Broadcast = next network minus 1 (octets to the right become 255).', 'First host = network + 1. Last host = broadcast − 1.'],
    gen() {
      const p = rndP(17, 29), ip = randHost(p), I = info(ip, p), o = octOf(p), m = magic(p), v = (ip >>> (24 - o * 8)) & 255;
      return { q: `Host ${code(`${n2ip(ip)}/${p}`)}. Give the network and broadcast addresses.`, f: [{ l: 'Network', a: [n2ip(I.net)] }, { l: 'Broadcast', a: [n2ip(I.bc)] }],
        st: [`/${p} is ${code(mk(p))}. The interesting octet is octet ${o + 1}.`, `Block size = 256 − ${256 - m} = <b>${m}</b>.`, `Octet ${o + 1} of the address is ${v}. The multiple of ${m} at or below it is ${Math.floor(v / m) * m}, so the network is <b>${n2ip(I.net)}</b>.`, `The next network starts at ${Math.floor(v / m) * m + m} in that octet, so the broadcast is one less: <b>${n2ip(I.bc)}</b>.`, `Usable range: ${n2ip(I.first)} to ${n2ip(I.last)}.`] };
    },
  },
  {
    id: 'hosts', title: 'How many usable hosts in a prefix',
    ask: 'How many usable host addresses does a /27 provide?',
    method: ['Host bits = 32 − prefix.', 'Usable hosts = 2^(host bits) − 2. You lose the network and broadcast addresses.', 'Exceptions: a /31 gives 2 (point-to-point links, RFC 3021) and a /32 is a single host.'],
    gen() {
      const p = rnd(19, 30), h = 32 - p;
      return { q: `How many usable hosts does a ${code('/' + p)} provide?`, f: [{ l: 'Usable hosts', a: [String(P2(h) - 2)], ph: 'number' }], st: [`Host bits = 32 − ${p} = <b>${h}</b>.`, `2^${h} = ${P2(h)} addresses in the subnet.`, `Subtract 2 for network and broadcast: <b>${P2(h) - 2}</b>.`] };
    },
  },
  {
    id: 'needhosts', title: 'Smallest subnet for a number of hosts',
    ask: 'A department needs 50 hosts. Which mask gives the fewest wasted addresses?',
    method: ['Find the smallest power of 2 that is at least hosts + 2.', 'Host bits = that exponent.', 'Prefix = 32 − host bits. Convert to a dotted mask.'],
    gen() {
      const need = pick([rnd(3, 6), rnd(7, 14), rnd(15, 30), rnd(31, 62), rnd(63, 126), rnd(127, 254), rnd(255, 510), rnd(511, 1000)]);
      let h = 2; while (P2(h) - 2 < need) h++;
      const p = 32 - h;
      return { q: `A subnet must hold ${code(String(need))} hosts. What is the smallest subnet that fits? Give the prefix and the mask.`, f: [{ l: 'Prefix', a: [String(p)], ph: '/nn' }, { l: 'Subnet mask', a: [mk(p)] }],
        st: [`${need} hosts + 2 (network and broadcast) = ${need + 2} addresses needed.`, `The smallest power of 2 that is at least ${need + 2} is 2^${h} = ${P2(h)}. One size smaller, 2^${h - 1} − 2 = ${P2(h - 1) - 2} hosts, is too few.`, `Prefix = 32 − ${h} = <b>/${p}</b>, which is <b>${mk(p)}</b>.`] };
    },
  },
  {
    id: 'needsubnets', title: 'Split a network into a number of subnets',
    ask: 'You must divide 192.168.10.0/24 into at least 6 equal subnets. What prefix do you use, and how many hosts does each get?',
    method: ['Borrowed bits = the smallest n where 2^n is at least the number of subnets.', 'New prefix = old prefix + borrowed bits.', 'Hosts per subnet = 2^(32 − new prefix) − 2.'],
    gen() {
      const [base, bp] = pick([['192.168.10.0', 24], ['172.16.0.0', 16], ['10.20.0.0', 16], ['192.168.100.0', 24], ['10.0.0.0', 8]]);
      const S = rnd(3, bp === 24 ? 30 : 60); let b = 0; while (P2(b) < S) b++;
      const np = bp + b;
      return { q: `Divide ${code(`${base}/${bp}`)} into at least ${code(String(S))} equal subnets, keeping as many hosts per subnet as possible. Give the new prefix and the usable hosts per subnet.`, f: [{ l: 'New prefix', a: [String(np)], ph: '/nn' }, { l: 'Hosts per subnet', a: [String(P2(32 - np) - 2)], ph: 'number' }],
        st: [`2^${b} = ${P2(b)} is the first power of 2 that reaches ${S}${b ? `, while 2^${b - 1} = ${P2(b - 1)} falls short` : ''}. Borrow <b>${b}</b> bits.`, `New prefix = /${bp} + ${b} = <b>/${np}</b> (${mk(np)}).`, `Hosts per subnet = 2^(32 − ${np}) − 2 = 2^${32 - np} − 2 = <b>${P2(32 - np) - 2}</b>.`] };
    },
  },
  {
    id: 'same', title: 'Are two hosts on the same subnet?',
    ask: 'Can 10.1.4.20/22 talk to 10.1.7.9 without a router?',
    method: ['Use the mask to find the network address of each host.', 'Same network address = same subnet, so they talk directly. Different = they need a router.', 'Shortcut: with the block size, check whether both values in the interesting octet fall in the same block.'],
    gen() {
      const p = rndP(18, 28), a = randHost(p), I = info(a, p), sameNet = Math.random() < 0.5;
      let b = sameNet ? I.first + rnd(0, I.last - I.first) : (Math.random() < .5 ? I.bc + 1 + rnd(1, 20) : I.net - 1 - rnd(1, 20));
      b = b >>> 0; if (b === a) b = I.last;
      const J = info(b, p), yes = J.net === I.net;
      return { q: `With mask ${code(mk(p))}, are ${code(n2ip(a))} and ${code(n2ip(b))} on the same subnet?`, f: [{ l: 'Answer', choices: ['Same subnet', 'Different subnets'], a: [yes ? 'Same subnet' : 'Different subnets'] }],
        st: [`Block size in octet ${octOf(p) + 1} = ${magic(p)}.`, `${n2ip(a)} is in network <b>${n2ip(I.net)}</b>.`, `${n2ip(b)} is in network <b>${n2ip(J.net)}</b>.`, yes ? 'Same network, so they reach each other directly.' : 'Different networks, so traffic between them needs a router.'] };
    },
  },
  {
    id: 'nth', title: 'List the subnets or find the Nth one',
    ask: 'What is the network address of the 4th subnet when 192.168.1.0/24 is split into /27s?',
    method: ['Block size = 2^(32 − new prefix), counted in the interesting octet.', 'Subnets start at the base and step by the block size: 0, block, 2×block, and so on.', 'The Nth subnet starts at (N − 1) × block.'],
    gen() {
      const p = rnd(25, 29), N = rnd(2, Math.min(8, P2(p - 24))), base = `192.168.${rnd(0, 255)}.0`, blk = P2(32 - p);
      const start = ip2n(base) + (N - 1) * blk;
      return { q: `${code(base + '/24')} is split into ${code('/' + p)} subnets. What is the network address of subnet number ${N} (counting the first as 1)?`, f: [{ l: 'Network address', a: [n2ip(start)] }],
        st: [`Block size = 2^(32 − ${p}) = <b>${blk}</b>.`, `Subnets begin at ${Array.from({ length: Math.min(N + 1, 6) }, (_, i) => i * blk).join(', ')}…`, `Subnet ${N} starts at (${N} − 1) × ${blk} = ${(N - 1) * blk}: <b>${n2ip(start)}</b>.`] };
    },
  },
  {
    id: 'classify', title: 'Is it a host, network, or broadcast address?',
    ask: 'Which of these could be assigned to a host: 192.168.5.63/26, 192.168.5.64/26, 192.168.5.65/26?',
    method: ['Find the network and broadcast addresses of the subnet the address is in.', 'If it equals the network address, it is the network ID. If it equals the broadcast, it is the broadcast.', 'Anything between them is a usable host address.'],
    gen() {
      const p = rndP(22, 29), h = randHost(p), I = info(h, p), kind = pick(['net', 'bc', 'host']);
      const ip = kind === 'net' ? I.net : kind === 'bc' ? I.bc : h;
      const lab = { net: 'Network address', bc: 'Broadcast address', host: 'Usable host address' }[kind];
      return { q: `What kind of address is ${code(`${n2ip(ip)}/${p}`)}?`, f: [{ l: 'Answer', choices: ['Usable host address', 'Network address', 'Broadcast address'], a: [lab] }],
        st: [`Block size ${magic(p)} in octet ${octOf(p) + 1}.`, `This subnet runs from ${n2ip(I.net)} (network) to ${n2ip(I.bc)} (broadcast).`, `So ${n2ip(ip)} is the <b>${lab.toLowerCase()}</b>.`] };
    },
  },
  {
    id: 'convert', title: 'Convert between mask and CIDR',
    ask: 'What is 255.255.240.0 in CIDR notation? What mask is a /29?',
    method: ['Each 255 octet is 8 bits.', 'Learn the partial-octet values: 128 = 1 bit, 192 = 2, 224 = 3, 240 = 4, 248 = 5, 252 = 6, 254 = 7.', 'Add them up for the prefix, or reverse the process for the mask.'],
    gen() {
      const p = rndP(9, 30), toCidr = Math.random() < .5, o = octOf(p), part = (pmask(p) >>> (24 - o * 8)) & 255;
      const st = [`${o} full octet${o === 1 ? '' : 's'} of 255 = ${o * 8} bits.`, `The next octet is ${part}, which is ${p - o * 8} bit${p - o * 8 === 1 ? '' : 's'}.`, `${o * 8} + ${p - o * 8} = <b>/${p}</b> = <b>${mk(p)}</b>.`];
      return toCidr ? { q: `Write ${code(mk(p))} as a prefix length.`, f: [{ l: 'Prefix', a: [String(p)], ph: '/nn' }], st } : { q: `Write ${code('/' + p)} as a dotted-decimal mask.`, f: [{ l: 'Subnet mask', a: [mk(p)] }], st };
    },
  },
  {
    id: 'summary', title: 'Summarize routes (supernetting)',
    ask: 'Which single route summarizes 10.4.8.0/24, 10.4.9.0/24, 10.4.10.0/24, and 10.4.11.0/24?',
    method: ['Write the changing octet of the first and last network in binary.', 'Count how many leading bits they share. Prefix = bits in the fixed octets before it + shared bits.', 'The summary network is the first address with the non-shared bits set to 0. The networks must be contiguous and aligned to the block.'],
    gen() {
      const k = pick([2, 4, 8, 16]), a = rnd(1, 30), c = Math.floor(rnd(0, 255 - k) / k) * k, b = Math.log2(k), p = 24 - b;
      const nets = Array.from({ length: k }, (_, i) => `10.${a}.${c + i}.0/24`);
      const bin = n => n.toString(2).padStart(8, '0');
      return { q: `Give the single summary route for ${k <= 4 ? nets.map(code).join(', ') : `${code(nets[0])} through ${code(nets[k - 1])} (${k} contiguous /24s)`}.`, f: [{ l: 'Summary route', a: [`10.${a}.${c}.0/${p}`], ph: 'a.b.c.d/nn' }],
        st: [`Third octet runs from ${c} (${bin(c)}) to ${c + k - 1} (${bin(c + k - 1)}).`, `They share the first ${8 - b} bits of that octet, plus the 16 bits of the first two octets: 16 + ${8 - b} = <b>/${p}</b>.`, `Summary: <b>10.${a}.${c}.0/${p}</b>. Check: a /${p} covers ${k} /24s starting at ${c}, which is a multiple of ${k}.`] };
    },
  },
  {
    id: 'wildcard', title: 'Wildcard mask for an ACL',
    ask: 'What wildcard mask matches the whole 10.10.32.0/20 network in an ACL?',
    method: ['Wildcard = 255.255.255.255 minus the subnet mask, octet by octet.', 'A 0 bit means "must match" and a 1 bit means "ignore".', 'Shortcut: in the interesting octet the wildcard is block size − 1.'],
    gen() {
      const p = rnd(16, 30), ip = randHost(p), I = info(ip, p);
      return { q: `Write the ACL entry's address and wildcard that match every address in ${code(`${n2ip(I.net)}/${p}`)}. Give the wildcard mask.`, f: [{ l: 'Wildcard mask', a: [I.wild] }],
        st: [`Mask for /${p}: ${code(mk(p))}.`, `255.255.255.255 − ${mk(p)} = <b>${I.wild}</b>.`, `ACL form: ${code(`${n2ip(I.net)} ${I.wild}`)}.`] };
    },
  },
  {
    id: 'v6', title: 'IPv6 prefixes and subnet counts',
    ask: 'An ISP gives a site a /48. How many /64 subnets can it create?',
    method: ['IPv6 LANs use /64, which leaves 64 bits for the interface ID.', 'Subnets available = 2^(64 − assigned prefix).', 'Common sizes: a /48 gives 65,536 /64s; a /56 gives 256; a /60 gives 16.'],
    gen() {
      const p = pick([48, 52, 56, 60, 62]), n = P2(64 - p);
      return { q: `A site is assigned a ${code('/' + p)}. How many /64 subnets can it create?`, f: [{ l: 'Number of /64s', a: [String(n), n.toLocaleString('en-US')], ph: 'number' }], st: [`Subnet bits = 64 − ${p} = ${64 - p}.`, `2^${64 - p} = <b>${n.toLocaleString('en-US')}</b> subnets.`] };
    },
  },
];

export function subtypes(el) {
  const norm = v => String(v ?? '').trim().toLowerCase().replace(/,/g, '').replace(/^\//, '').replace(/\s+/g, '');
  const names = [...TYPES.map(t => [t.id, t.title]), ['vlsm', 'VLSM: different sizes from one block']];
  const list = m => `<ol>${m.map(x => `<li>${x}</li>`).join('')}</ol>`;
  // One question type at a time: the question on the left, and the method, a worked example or the solution beside it. On a phone they are tabs.
  const side = (v, html) => `<div class="st-p" data-p="${v}">${html}</div>`;
  const tabs = `<div class="seg st-sw" role="group" aria-label="Help with this type">${[['p', 'Practice'], ['m', 'Method'], ['x', 'Example'], ['s', 'Solution']].map(([v, t]) => `<button data-v="${v}"${v === 's' ? ' disabled' : ''}>${t}</button>`).join('')}</div>`;
  const head = (i, t, ask) => `<div class="st-top"><h3><span>${i + 1}</span>${esc(t)}</h3><p class="st-ask">Typical wording: “${esc(ask)}”</p></div>`;
  el.innerHTML = `<div class="st-wrap"><nav class="st-nav" aria-label="Question types">${names.map(([id, t], i) => `<button data-go="${id}"><span>${i + 1}</span>${esc(t)}</button>`).join('')}</nav><select class="st-sel" aria-label="Question type">${names.map(([id, t], i) => `<option value="${id}">${i + 1}. ${esc(t)}</option>`).join('')}</select>
    ${TYPES.map((t, i) => `<section class="st-card" id="st-${t.id}" data-show="p">${head(i, t.title, t.ask)}${tabs}<div class="st-try"><b class="st-lbl">Practice question</b><div class="st-tb"></div></div>${side('m', list(t.method))}${side('x', '<div class="st-exb"></div>')}${side('s', '<div class="st-fb" aria-live="polite"></div>')}</section>`).join('')}
    <section class="st-card st-one" id="st-vlsm">${head(TYPES.length, names[TYPES.length][1], 'Allocate subnets for 100, 50, 20, and 2 hosts from 192.168.50.0/24 with no overlap.')}<div class="st-p"><b class="st-lbl">Method</b>${list(['Sort the needs largest first.', 'Give each the smallest subnet that fits (type 3).', 'Start each one at the next address that is a multiple of its own block size.'])}</div><div><button class="btn pri" data-go2>Practice with the VLSM planner</button></div></section></div>`;
  const go = id => { el.querySelectorAll('.st-card').forEach(c => c.classList.toggle('on', c.id === 'st-' + id)); el.querySelectorAll('[data-go]').forEach(b => { const on = b.dataset.go === id; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); el.querySelector('.st-sel').value = id; };
  const show = (card, v) => { card.dataset.show = v; card.querySelectorAll('[data-v]').forEach(b => { const on = b.dataset.v === v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); };
  el.querySelectorAll('[data-go]').forEach(b => { b.onclick = () => go(b.dataset.go); }); el.querySelector('.st-sel').onchange = e => go(e.target.value); go(TYPES[0].id);
  el.querySelectorAll('[data-v]').forEach(b => { b.onclick = () => show(b.closest('.st-card'), b.dataset.v); });
  el.querySelector('[data-go2]').onclick = () => el.dispatchEvent(new CustomEvent('planner', { bubbles: true }));
  TYPES.forEach(t => {
    const card = el.querySelector('#st-' + t.id);
    const E = t.gen();
    card.querySelector('.st-exb').innerHTML = `<p class="st-q">${E.q}</p><ol class="st-steps">${E.st.map(x => `<li>${x}</li>`).join('')}</ol><p class="st-ans">Answer: ${E.f.map(f => `${f.l === 'Answer' ? '' : esc(f.l) + ' '}${code(f.a[0])}`).join(' · ')}</p>`;
    const tb = card.querySelector('.st-tb'), fb = card.querySelector('.st-fb'), sol = card.querySelector('[data-v=s]');
    let Q, done;
    function fresh() { Q = t.gen(); done = false; sol.disabled = true; show(card, 'p'); draw(); }
    function draw() {
      tb.innerHTML = `<p class="st-q">${Q.q}</p><div class="st-f">${Q.f.map((f, i) => f.choices ? `<div class="st-ch" role="group" aria-label="${esc(f.l)}">${f.choices.map(c => `<button type="button" class="chip" data-i="${i}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>` : `<label><span>${esc(f.l)}</span><input data-i="${i}" placeholder="${esc(f.ph || 'a.b.c.d')}" autocomplete="off" spellcheck="false" inputmode="${f.ph === 'number' ? 'numeric' : 'decimal'}"></label>`).join('')}</div>
        <div class="sbar"><button class="btn sm" data-a="new">New question</button><span style="flex:1"></span><button class="btn sm pri" data-a="check">Check</button></div>`;
      const vals = {};
      tb.querySelectorAll('input[data-i]').forEach(i => { i.oninput = () => vals[i.dataset.i] = i.value; i.onkeydown = e => { if (e.key === 'Enter') tb.querySelector('[data-a=check]').click(); }; });
      tb.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { vals[b.dataset.i] = b.dataset.c; tb.querySelectorAll(`[data-c][data-i="${b.dataset.i}"]`).forEach(x => x.classList.toggle('sel', x === b)); });
      tb.querySelector('[data-a=new]').onclick = fresh;
      tb.querySelector('[data-a=check]').onclick = () => {
        if (done) { fresh(); tb.querySelector('input,[data-c]')?.focus(); return; }
        const ok = Q.f.map((f, i) => f.a.some(a => norm(a) === norm(vals[i])));
        const all = ok.every(Boolean); done = true;
        store.set(st => { st.subnet = st.subnet || { n: 0, ok: 0 }; st.subnet.n++; if (all) st.subnet.ok++; });
        tb.querySelectorAll('input[data-i]').forEach(i => i.classList.toggle('bad', !ok[+i.dataset.i]));
        tb.querySelectorAll('input[data-i]').forEach(i => i.classList.toggle('good', ok[+i.dataset.i]));
        tb.querySelector('[data-a=check]').textContent = 'Next question';
        sol.disabled = false; show(card, 's');
        fb.innerHTML = `<div class="callout ${all ? 'tip' : 'trap'}"><b>${all ? 'Correct.' : 'Not quite.'}</b> ${all ? '' : `Answer: ${Q.f.map(f => `${f.l === 'Answer' ? '' : esc(f.l) + ' '}${code(f.a[0])}`).join(' · ')}`}<ol class="st-steps">${Q.st.map(x => `<li>${x}</li>`).join('')}</ol></div>`;
      };
    }
    fresh();
  });
}

export const SUBNET = { calc, drill, vlsm, subtypes };
