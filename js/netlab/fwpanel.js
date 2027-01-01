// The settings of a firewall in the network lab, as lists and forms: its rules, ports, port forwards and routes. The console
// (js/net/fortios.js) changes the same things. firewall.js says what each setting does.
import { SERVICES } from './firewall.js';
import { isIp, ip2prefix, mask2ip, n2ip, netOf, inNet } from '../net/ip.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VIEWS = [['rules', 'Rules'], ['ports', 'Ports'], ['vips', 'Port forwards'], ['routes', 'Routes']], ROLE = { wan: 'internet', lan: 'inside', dmz: 'DMZ' };
const isMask = m => isIp(m) && mask2ip(ip2prefix(m)) === m;
const place = new WeakMap(); // which list a firewall shows, and the entry that is open in a form

/* env: { d: the firewall, sim, where(device, port): what a port leads to, changed(text): after a change, which draws the panel again,
   rulesOnly: true to leave out the other lists } */
export function fwPanel(x, { d, sim, where, changed, rulesOnly }) {
  const at = place.get(d) || { view: 'rules', open: null }; place.set(d, at); const ports = Object.keys(d.ifs);
  const side = p => d.ifs[p]?.alias || ROLE[d.ifs[p]?.role] || '', P = p => `${p}${side(p) ? ` (${side(p)})` : ''}`, S = p => `${p}<small>${side(p)}</small>`, go = (view, open = null) => { Object.assign(at, { view, open }); fwPanel(x, { d, sim, where, changed, rulesOnly }); };
  const tab = (heads, rows) => `<table class="t"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-k="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const edit = (k, t) => `<button class="fw-e" data-o="${esc(k)}">${esc(t)}</button>`;
  const LIST = {
    rules: () => `<p>A new conversation is compared with the rules from the top down. The first one that fits decides. Replies need no rule.</p>${tab(['Order', 'Name', 'From', 'To', 'Source', 'Destination', 'Service', 'Action'], [
      ...d.policies.map((r, i) => [`<span class="fw-m"><button data-up="${i}" aria-label="Move rule ${r.id} up"${i ? '' : ' disabled'}>↑</button><button data-dn="${i}" aria-label="Move rule ${r.id} down"${i < d.policies.length - 1 ? '' : ' disabled'}>↓</button></span>`, `${edit(r.id, r.name || `Rule ${r.id}`)}<small>used ${sim.used(d.label, r.id)}×</small>`, r.from.map(S).join(''), r.to.map(S).join(''), esc(r.src.join(', ')), esc(r.dst.join(', ')), esc(r.svc.join(', ')), r.off ? 'Off' : r.act === 'accept' ? `<b class="ok">Allow</b>${r.nat ? ' + NAT' : ''}` : '<b class="no">Deny</b>']),
      ['Last', 'Hidden last rule', 'any', 'any', 'all', 'all', 'ALL', '<b class="no">Deny</b>']])}<button class="btn sm" data-o="">Add a rule</button>`,
    ports: () => `<p>Each port is one side of the firewall. Traffic between two ports needs a rule.</p>${tab(['Port', 'Goes to', 'Address', 'Side', 'State'], ports.map(p => { const i = d.ifs[p], up = sim.portUp(d.label, p); return [edit(p, p), esc(where(d.label, p) || 'free'), i.ip ? `${i.ip}/${i.prefix}` : 'No address', ROLE[i.role] || 'not set', `<span class="nl-u${up ? ' up' : ''}">${i.shut ? 'Shut down' : up ? 'Up' : 'Down'}</span>`]; }))}`,
    vips: () => `<p>A port forward leads a public address to a device inside. It works once a rule names it as the destination.</p>${Object.keys(d.vips).length ? tab(['Name', 'Comes in at', 'Public address', 'Leads to'], Object.entries(d.vips).map(([n, v]) => [edit(n, n), esc(P(v.if)), `${v.ext}${v.port ? `, port ${v.port}` : ', every port'}`, `${v.to}${v.port ? `, port ${v.toPort}` : ''}`])) : ''}<button class="btn sm" data-o="">Add a port forward</button>`,
    routes: () => `<p>Networks that are not at one of its own ports need a route, in both directions. 0.0.0.0/0 is the default route.</p>${d.routes.length ? tab(['Network', 'Gateway', 'Port'], d.routes.map((r, i) => [edit(i, `${r.net}/${r.prefix}`), r.via, ports.find(p => d.ifs[p].ip && inNet(r.via, d.ifs[p].ip, d.ifs[p].prefix)) || 'not reachable'])) : ''}<button class="btn sm" data-o="">Add a route</button>`,
  };
  const NEW = at.open === '', text = (k, l, v, ph = '', list = '') => `<label><span>${l}</span><input type="text" data-k="${k}" value="${esc(v ?? '')}" placeholder="${ph}"${list ? ` list="${list}"` : ''} autocomplete="off" spellcheck="false"></label>`;
  const pick = (k, l, v, o) => `<label><span>${l}</span><select data-k="${k}">${o.map(([a, t]) => `<option value="${esc(a)}"${a === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`, tick = (k, l, v) => `<label><input type="checkbox" data-k="${k}"${v ? ' checked' : ''}> ${l}</label>`;
  const PORTS = ports.map(p => [p, P(p)]), ANY = [['any', 'any']];
  /* A form: its title, its fields, and save(read a field, complain), which changes the firewall. */
  const FORM = {
    rules() {
      const r = NEW ? { from: [ports[1]], to: [ports[0]], src: ['all'], dst: ['all'], svc: ['HTTP'], act: 'accept' } : d.policies.find(p => String(p.id) === at.open); if (!r) return null;
      const names = (k, more) => (val, no) => { const out = []; for (const t of val(k).split(',').map(s => s.trim()).filter(Boolean)) { const [ip, m] = t.split('/'); if (t === 'all' || d.addrs[t] || more?.[t]) out.push(t); else if (isIp(ip) && (m === undefined || (/^\d+$/.test(m) && +m <= 32))) { const pre = m === undefined ? 32 : +m, n = `${n2ip(netOf(ip, pre))}/${pre}`; d.addrs[n] = { ip: n2ip(netOf(ip, pre)), prefix: pre }; out.push(n); } else return no(k, `"${esc(t)}" is no address. Examples: all, 192.168.10.0/24, 192.168.10.5.`); } return out.length ? out : no(k, 'Say at least one, or "all".'); };
      return [NEW ? 'New rule' : `Rule ${r.id}`, `<div class="nl-i">${text('name', 'Name', r.name, 'Users to internet')}${pick('act', 'Action', r.act, [['accept', 'Allow'], ['deny', 'Deny']])}${pick('from', 'From', r.from[0], [...PORTS, ...ANY])}${pick('to', 'To', r.to[0], [...PORTS, ...ANY])}${text('src', 'Source', r.src.join(', '), 'all', 'fw-src')}${text('dst', 'Destination', r.dst.join(', '), 'all', 'fw-dst')}</div>
<datalist id="fw-src">${['all', ...Object.keys(d.addrs)].map(a => `<option value="${esc(a)}">`).join('')}</datalist><datalist id="fw-dst">${['all', ...Object.keys(d.vips), ...Object.keys(d.addrs)].map(a => `<option value="${esc(a)}">`).join('')}</datalist>
<fieldset><legend>Services</legend><div class="nl-r fw-s">${Object.keys(SERVICES).map(s => tick('s:' + s, s, r.svc.includes(s))).join('')}</div></fieldset><div class="nl-r">${tick('nat', 'NAT: use the address of the outgoing port', r.nat)}${tick('on', 'Rule is on', !r.off)}</div>`, (val, no) => {
        const src = names('src')(val, no); if (!src) return; const dst = names('dst', d.vips)(val, no); if (!dst) return; let svc = Object.keys(SERVICES).filter(s => val('s:' + s)); if (!svc.length) return no('s:ALL', 'Choose at least one service.'); if (svc.includes('ALL')) svc = ['ALL'];
        const o = { ...r, id: r.id || Math.max(0, ...d.policies.map(p => p.id)) + 1, name: val('name').slice(0, 35), act: val('act'), from: [val('from')], to: [val('to')], src, dst, svc, nat: val('nat'), off: !val('on') }; if (!o.off) delete o.off; if (!o.nat) delete o.nat;
        if (NEW) d.policies.push(o); else d.policies.splice(d.policies.indexOf(r), 1, o); return true;
      }, () => { d.policies.splice(d.policies.indexOf(r), 1); }];
    },
    ports() {
      const i = d.ifs[at.open]; if (!i) return null;
      return [at.open, `<div class="nl-i">${text('ip', 'IP address', i.ip, '192.168.10.1')}${text('mask', 'Subnet mask', i.ip ? mask2ip(i.prefix) : '', '255.255.255.0')}${pick('role', 'Side', i.role || '', [['', 'not set'], ...Object.entries(ROLE)])}${text('helper', 'DHCP server to pass requests to', i.helper, 'none')}</div><div class="nl-r">${tick('ping', 'Answers a ping', i.access?.includes('ping'))}${tick('on', 'Port is on', !i.shut)}</div>`, (val, no) => {
        const ip = val('ip'), m = val('mask'), h = val('helper'); if (ip && !isIp(ip)) return no('ip', 'The IP address needs four numbers from 0 to 255.'); if (ip && !isMask(m)) return no('mask', 'This is not a subnet mask. A common one is 255.255.255.0.'); if (h && !isIp(h)) return no('helper', 'This is not an address.');
        const pre = ip ? ip2prefix(m) : 0, o = ip && ports.find(p => p !== at.open && d.ifs[p].ip && (inNet(ip, d.ifs[p].ip, d.ifs[p].prefix) || inNet(d.ifs[p].ip, ip, pre))); if (o) return no('ip', `This network overlaps with the one at ${o}.`);
        Object.assign(i, { ip: ip || null, prefix: pre, role: val('role') || undefined, helper: h || undefined, access: [...(i.access || []).filter(a => a !== 'ping'), ...(val('ping') ? ['ping'] : [])], shut: !val('on') }); return true;
      }];
    },
    vips() {
      const v = NEW ? { if: ports.find(p => d.ifs[p].role === 'wan') || ports[0], port: 80, toPort: 80 } : d.vips[at.open]; if (!v) return null; if (NEW) v.ext = d.ifs[v.if].ip;
      return [NEW ? 'New port forward' : at.open, `<div class="nl-i">${NEW ? text('name', 'Name', '', 'Web_page') : ''}${pick('if', 'Comes in at', v.if, PORTS)}${text('ext', 'Public address', v.ext, '203.0.113.2')}${text('port', 'TCP port (empty: every port)', v.port)}${text('to', 'Leads to address', v.to, '192.168.30.10')}${text('toPort', 'And port', v.toPort)}</div>`, (val, no) => {
        const name = NEW ? val('name').replace(/[\s,]+/g, '_') : at.open, n = k => (/^\d+$/.test(val(k)) && +val(k) > 0 && +val(k) < 65536 ? +val(k) : null); if (!name || (NEW && d.vips[name])) return no('name', name ? 'This name is taken.' : 'A rule needs a name to point to.');
        for (const k of ['ext', 'to']) if (!isIp(val(k))) return no(k, 'This is not an address.'); if (val('port') && !n('port')) return no('port', 'A port is a number from 1 to 65535.'); if (val('port') && val('toPort') && !n('toPort')) return no('toPort', 'A port is a number from 1 to 65535.');
        d.vips[name] = { if: val('if'), ext: val('ext'), to: val('to'), ...(n('port') ? { port: n('port'), toPort: n('toPort') || n('port') } : {}) }; return true;
      }, no => { const by = d.policies.find(p => p.dst.includes(at.open)); if (by) return no(null, `Rule "${esc(by.name || by.id)}" still uses it.`); delete d.vips[at.open]; }];
    },
    routes() {
      const r = NEW ? {} : d.routes[at.open]; if (!r) return null;
      return [NEW ? 'New route' : 'Route', `<div class="nl-i">${text('net', 'Network', r.net, '0.0.0.0')}${text('mask', 'Subnet mask', r.net ? mask2ip(r.prefix) : '', '0.0.0.0')}${text('via', 'Gateway', r.via, '203.0.113.1')}</div>`, (val, no) => {
        if (!isIp(val('net'))) return no('net', 'This is not a network address. For the default route, use 0.0.0.0.'); if (!isMask(val('mask'))) return no('mask', 'This is not a subnet mask. For the default route, use 0.0.0.0.'); if (!isIp(val('via'))) return no('via', 'The gateway is not an address.');
        const pre = ip2prefix(val('mask')), o = { ...(r.id ? { id: r.id } : {}), net: n2ip(netOf(val('net'), pre)), prefix: pre, via: val('via') }; if (NEW) d.routes.push(o); else d.routes.splice(at.open, 1, o); return true;
      }, () => { d.routes.splice(at.open, 1); }];
    },
  };
  const f = at.open !== null && FORM[at.view](); if (at.open !== null && !f) at.open = null; // somebody removed it in the console
  x.innerHTML = `<div class="fw">${rulesOnly ? '' : `<div class="seg fw-v" role="group" aria-label="Settings of the firewall">${VIEWS.map(([k, t]) => `<button data-v="${k}" class="${k === at.view ? 'on' : ''}" aria-pressed="${k === at.view}">${t}</button>`).join('')}</div>`}${f ? `<form class="nl-form" novalidate><h4>${esc(f[0])}</h4>${f[1]}<div class="nl-go"><button class="btn pri">Save</button><button class="btn" type="button" data-b="back">Back</button>${f[3] && !NEW ? '<button class="btn" type="button" data-b="del">Delete</button>' : ''}<span role="status"></span></div></form>` : LIST[at.view]()}</div>`;
  const form = x.querySelector('form'), el = k => form.querySelector(`[data-k="${k}"]`), val = k => { const e = el(k); return e.type === 'checkbox' ? e.checked : e.value.trim(); };
  const no = (k, t) => { form.querySelectorAll('.bad').forEach(b => b.classList.remove('bad')); if (k) { el(k).classList.add('bad'); el(k).focus(); } const o = form.querySelector('.nl-go span'); o.className = 'bad'; o.innerHTML = t; return false; };
  const done = text => { at.open = null; changed(text); };
  if (form) form.onsubmit = e => { e.preventDefault(); if (f[2](val, no)) done(`${d.label}: saved.`); };
  x.onclick = e => {
    const b = e.target.closest('button'); if (!b || !x.contains(b)) return; const s = b.dataset;
    if (s.v) go(s.v); else if (s.o !== undefined) go(at.view, s.o); else if (s.b === 'back') go(at.view); else if (s.b === 'del') { if (f[3](no) !== false) done(`${d.label}: removed.`); }
    else if (s.up || s.dn) { const i = +(s.up ?? s.dn), j = s.up ? i - 1 : i + 1, l = d.policies; [l[i], l[j]] = [l[j], l[i]]; changed(`${d.label}: the order of the rules has changed.`); }
  };
}
