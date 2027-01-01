// The settings of an access point and the Wi-Fi of a laptop in the network lab, and the picture of who sends on which channel.
// wifi.js works out the signals. Fields have the names of FIELD there, so a lab can say which one to change.
import { BANDS, BAND_IDS, POWER, SEC, GOOD, FIELD, setField, signal, percent, quality, apsOf } from './wifi.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const VIEWS = { ap: [['nets', 'Networks'], ['radios', 'Radios'], ['who', 'Connected']], laptop: [['wifi', 'Wi-Fi'], ['ip', 'IP address'], ['range', 'Networks in range']] };
const place = new WeakMap(); // which part of a device's settings is open
const pick = (k, l, v, o) => `<label><span>${l}</span><select data-k="${k}">${o.map(([a, t]) => `<option value="${esc(a)}"${String(a) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select></label>`, text = (k, l, v, ph = '') => `<label><span>${l}</span><input type="text" data-k="${k}" value="${esc(v)}" placeholder="${ph}" autocomplete="off" spellcheck="false"></label>`;
const table = (heads, rows, none) => (rows.length ? `<table class="t"><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-k="${heads[i]}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table>` : `<p>${none}</p>`);
const level = s => `<span class="wf-l ${s >= GOOD ? 'ok' : s >= -75 ? 'mid' : 'bad'}">${s} dBm</span>`;

/* env: { d: the device, sim, net, hostForm(box): the form with the IP address, changed(text): after a change, which draws the panel again } */
export function wifiPanel(x, env) {
  const { d, sim, net, hostForm, changed } = env, ap = d.kind === 'ap', views = VIEWS[ap ? 'ap' : 'laptop'], at = place.get(d) || views[0][0]; place.set(d, at);
  const air = !ap && sim.air(d.label), form = html => `<form class="nl-form" novalidate>${html}<div class="nl-go"><button class="btn pri">Apply</button><span role="status"></span></div></form>`;
  const DRAW = {
    nets: () => form(`${[0, 1].map(i => { const s = d.ssids[i] || { name: '', sec: 'wpa2', pass: '', vlan: 0 }; return `<fieldset><legend>${i ? 'Second network' : 'First network'}</legend><div class="nl-i wf-4">${text(`n${i}`, 'Name (SSID)', s.name, i ? 'none' : '')}${pick(`sec${i}`, 'Security (Personal)', s.sec, Object.entries(SEC))}${text(`pass${i}`, 'Password', s.pass)}${text(`vlan${i}`, 'VLAN tag', s.vlan)}</div></fieldset>`; }).join('')}`),
    radios: () => form(BAND_IDS.map(b => { const B = BANDS[b], r = d.radios[b]; return `<fieldset><legend>${B.t}</legend><div class="nl-i wf-3"><label class="wf-on"><input type="checkbox" data-k="on${b}"${r.on ? ' checked' : ''}> Radio is on</label>${pick(`ch${b}`, 'Channel', r.ch, B.ch.map(c => [c, c]))}${pick(`pw${b}`, 'Power', r.power, Object.entries(POWER).map(([k, [t, p]]) => [k, `${t}, ${p} dBm`]))}</div></fieldset>`; }).join('')),
    who: () => `<p>A signal of ${GOOD} dBm or closer to 0 is strong. The speed follows from it.</p>${table(['Laptop', 'Network', 'Channel', 'Signal', 'Speed'], Object.values(net.devices).filter(q => q.wifi && sim.air(q.label)?.ap === d.label).map(q => { const a = sim.air(q.label); return [esc(q.label), esc(a.ssid), `${a.ch} (${BANDS[a.band].t})`, level(a.rssi), `${Math.round(a.rate)} Mbps`]; }), 'No laptop is connected to this access point.')}`,
    wifi() {
      const names = [...new Set([d.wifi.ssid, ...sim.scan(d.label).filter(s => s.rssi >= -90).map(s => s.ssid)])].filter(Boolean), q = air.ap && quality(air);
      const note = !air.ap ? `<b>Not connected:</b> ${esc(air.why)}.` : `<b>Connected to ${esc(air.ap)}.</b> ${air.by.length && air.sinr < 20 ? `${esc(air.by.join(' and '))} sends on an overlapping channel, and frames get lost.` : air.rssi < GOOD ? 'The signal is weak for calls. Farther away, frames get lost.' : air.shared.length ? `It takes turns on channel ${air.ch} with ${esc(air.shared.join(' and '))}.` : 'The signal is strong and clean.'}`;
      return `<div class="wf-now"><p>${note}</p><dl>${[['Signal', air.ap ? `${level(air.rssi)} ${percent(air.rssi)}%` : '-'], ['Quality', q ? q[1] : '-'], ['Channel', air.ap ? `${air.ch} (${BANDS[air.band].t})` : '-'], ['Security', air.ap ? air.auth.replace('-Personal', '') : '-']].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl></div>${form(`<div class="nl-i wf-3">${pick('ssid', 'Network (SSID)', d.wifi.ssid, names.map(n => [n, n]))}${text('wpass', 'Password', d.wifi.pass)}${pick('band', 'Band', d.wifi.band, [['auto', 'Automatic'], ...BAND_IDS.map(b => [b, `Only ${BANDS[b].t}`])])}</div>`)}`;
    },
    ip: () => '<div class="wf-ip"></div>',
    range: () => `<p>Each hump is an access point and the channels it fills. Higher is stronger.</p><div class="wf-ch"></div>`,
  };
  x.innerHTML = `<div class="fw wf"><div class="seg fw-v" role="group" aria-label="Settings of ${esc(d.label)}">${views.map(([k, t]) => `<button data-v="${k}" class="${k === at ? 'on' : ''}" aria-pressed="${k === at}">${t}</button>`).join('')}</div>${DRAW[at]()}</div>`;
  x.onclick = e => { const b = e.target.closest('[data-v]'); if (b) { place.set(d, b.dataset.v); wifiPanel(x, env); } };
  if (at === 'ip') return hostForm(x.querySelector('.wf-ip'), d);
  if (at === 'range') return chart(x.querySelector('.wf-ch'), net, d);
  const f = x.querySelector('form'); if (!f) return; const all = [...f.querySelectorAll('[data-k]')], el = k => f.querySelector(`[data-k="${k}"]`), out = f.querySelector('.nl-go span');
  f.onsubmit = e => {
    e.preventDefault(); all.forEach(q => q.classList.remove('bad')); const no = (k, t) => { el(k).classList.add('bad'); el(k).focus(); out.className = 'bad'; out.textContent = t; };
    if (at === 'nets') for (const i of [0, 1]) {
      const v = k => el(k + i).value.trim(); if (!v('n')) continue; if (v('sec') !== 'open' && (v('pass').length < 8 || v('pass').length > 63)) return no(`pass${i}`, 'A Wi-Fi password has 8 to 63 characters.'); if (!/^\d+$/.test(v('vlan')) || +v('vlan') > 4094) return no(`vlan${i}`, 'A VLAN is a number from 1 to 4094, or 0 for no tag.');
      if (i && v('n') === el('n0').value.trim()) return no('n1', 'Both networks have the same name.');
    }
    for (const q of all) if (FIELD[q.dataset.k]) setField(d, q.dataset.k, q.type === 'checkbox' ? q.checked : q.value.trim()); d.ssids = d.ssids?.filter((s, i) => !i || s.name);
    changed(); const o = document.querySelector('.wf .nl-go span'), a = !ap && sim.air(d.label); if (o) { o.className = a && !a.ap ? 'bad' : ''; o.textContent = ap || a.ap ? 'Applied.' : 'Applied, but it is still not connected.'; }
  };
}

/* The access points that a laptop hears, over the channels of both bands. Drawn for the width there is, so no text is scaled. */
function chart(box, net, d) {
  const H = Math.max(140, Math.min(200, (box.closest('.nl-dev')?.clientHeight || 400) - 130)), top = 22, base = H - 24, W = Math.max(290, box.clientWidth - 32), aps = apsOf(net), y = s => base - Math.max(0, Math.min(1, (s + 95) / 65)) * (base - top);
  const side = (b, x0, w) => {
    const two = b === '2.4', list = BANDS[b].ch, at = two ? c => x0 + (c + 1) / 14 * w : c => x0 + (list.indexOf(c) + .5) / list.length * w, half = two ? 2 / 14 * w : w / list.length / 2 - 2, full = {};
    const humps = aps.map((a, i) => ({ a, i, r: a.radios[b], s: a.radios[b].on ? signal(a, b, d) : -99 })).filter(h => h.s > -95).sort((p, q) => q.s - p.s).map(h => {
      const cx = at(h.r.ch), cy = y(h.s), n = full[h.r.ch] = (full[h.r.ch] || 0) + 1, c = `w${h.i % 4}`; // two on one channel: the names stand side by side
      return `<g class="${c}"><path d="${two ? `M${cx - half} ${base}Q${cx - half * .7} ${cy} ${cx} ${cy}T${cx + half} ${base}Z` : `M${cx - half} ${base}V${cy + 6}q0 -6 6 -6H${cx + half - 6}q6 0 6 6V${base}Z`}"/><text x="${cx + (n > 1 ? 24 : 0)}" y="${cy - 6 - (two && n === 1 && aps.some((o, j) => j !== h.i && o.radios[b].on && o.radios[b].ch !== h.r.ch && Math.abs(at(o.radios[b].ch) - cx) < 30 && o.label > h.a.label) ? 14 : 0)}">${esc(h.a.label)}</text></g>`;
    }).join('');
    return `<text class="h" x="${x0}" y="12">${BANDS[b].t}</text><line x1="${x0}" x2="${x0 + w}" y1="${base}" y2="${base}"/>${humps || `<text x="${x0 + w / 2}" y="${(top + base) / 2}">no radio on</text>`}${list.filter((c, i) => w > 190 || (two ? c % 5 === 1 : i % 2 === 0)).map(c => `<text x="${at(c)}" y="${base + 16}">${c}</text>`).join('')}`;
  };
  const w = (W - 28) / 2; box.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Access points by channel">${side('2.4', 0, w)}${side('5', w + 28, w)}</svg>${table(['Access point', 'Network', 'Channel', 'Signal', 'Security'], Object.values(net.devices).some(q => q.kind === 'ap') ? rows(net, d) : [], 'There is no access point yet.')}`;
}
const rows = (net, d) => apsOf(net).flatMap(a => BAND_IDS.filter(b => a.radios[b].on).map(b => [a, b, signal(a, b, d)])).sort((p, q) => q[2] - p[2]).map(([a, b, s]) => [esc(a.label), esc(a.ssids.filter(n => n.name).map(n => n.name).join(', ')), `${a.radios[b].ch} (${BANDS[b].t})`, level(s), esc(SEC[a.ssids[0].sec])]);
