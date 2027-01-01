// The radio part of the network lab: how strong an access point is at a laptop, which one the laptop joins, and what the
// other access points on the same or a neighboring channel do to it. sim.js turns the result into links that carry frames.
// An access point: { radios: { '2.4' | '5': { on, ch, power } }, ssids: [{ name, sec, pass, vlan }] }, vlan 0 is without a tag.
// A laptop is a Windows PC with wifi: { ssid, pass, band: 'auto' | '2.4' | '5', old: true if its card does not know WPA3 }.

/* What the drawing stands for, in meters. Distance is the only obstacle, and it counts for more than in the open, as if
   every room had thin walls: 2.4 GHz loses 30 dB for ten times the distance, 5 GHz 33 dB, and 5 GHz starts 7 dB lower. */
export const FLOOR = { w: 40, h: 28 };
export const BANDS = { '2.4': { t: '2.4 GHz', ch: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], first: 40, n: 3 }, '5': { t: '5 GHz', ch: [36, 40, 44, 48, 149, 153, 157, 161], first: 47, n: 3.3 } };
export const BAND_IDS = ['2.4', '5']; // in this order: the keys of an object that look like whole numbers come first
export const POWER = { low: ['Low', 8], medium: ['Medium', 14], high: ['High', 20] }; // dBm
export const SEC = { open: 'Open', wpa2: 'WPA2', mixed: 'WPA2/WPA3', wpa3: 'WPA3' }; // all of them Personal, with one password for everybody
export const GOOD = -67, LIMIT = -85, NOISE = -90; // dBm: strong enough for calls, too weak to join, and what is always in the air
const NEAR = [0, 1, 4, 9, 16]; // 2.4 GHz: dB that reach a channel this many numbers away. From 5 on, nothing does
const RATES = [[38, 286.8], [35, 258.1], [31, 229.4], [29, 206.5], [25, 172.1], [20, 154.9], [18, 137.6], [15, 103.2], [11, 68.8], [9, 51.6], [5, 34.4], [-99, 17.2]]; // 802.11ax, 20 MHz, two streams

const mW = db => 10 ** (db / 10), dB = w => 10 * Math.log10(w);
export const meters = (a, b) => Math.hypot((a.x - b.x) * FLOOR.w, (a.y - b.y) * FLOOR.h);
export const signal = (ap, band, at) => Math.round(POWER[ap.radios[band].power][1] - BANDS[band].first - 10 * BANDS[band].n * Math.log10(Math.max(1, meters(ap, at))));
/* How far a radio reaches with a good signal, in meters. */
export const reach = (ap, band) => 10 ** ((POWER[ap.radios[band].power][1] - BANDS[band].first - GOOD) / (10 * BANDS[band].n));
export const apsOf = net => Object.values(net.devices).filter(d => d.kind === 'ap');
const radios = net => apsOf(net).flatMap(d => BAND_IDS.filter(b => d.radios[b].on).map(band => ({ d, ap: d.label, band, ch: d.radios[band].ch })));
export const overlap = (band, a, b) => band === '2.4' && a !== b && Math.abs(a - b) < 5;

/* Everything a laptop hears: one entry per access point, band and network, the strongest first. */
export const scan = (net, k) => radios(net).flatMap(r => r.d.ssids.filter(s => s.name).map((s, i) => ({ ap: r.ap, band: r.band, ch: r.ch, rssi: signal(r.d, r.band, net.devices[k]), ssid: s.name, sec: s.sec, pass: s.pass, vlan: s.vlan || 0, i }))).sort((a, b) => b.rssi - a.rssi);
/* How clean the signal of one radio is at a place. sinr: dB above noise and interference. by: who disturbs it, shared: who takes turns on the same channel. */
function air(net, c, at) {
  let noise = mW(NOISE); const by = [], shared = [];
  for (const r of radios(net)) {
    if (r.ap === c.ap || r.band !== c.band) continue; const s = signal(r.d, r.band, at);
    if (r.ch === c.ch) { if (s >= -82) shared.push(r.ap); } else if (overlap(c.band, r.ch, c.ch)) { const w = s - NEAR[Math.abs(r.ch - c.ch)]; noise += mW(w); if (w > NOISE) by.push(r.ap); }
  }
  const sinr = Math.round(c.rssi - dB(noise)); return { sinr, by, shared, loss: sinr >= 20 ? 0 : Math.min(.9, ((20 - sinr) / 15) ** 2 * .8), rate: RATES.find(r => sinr >= r[0])[1] };
}
/* The access point that a laptop joins, with its signal, or { why } it joins none. 5 GHz wins while it is strong, as on most laptops. */
export function join(net, k) {
  const d = net.devices[k], w = d.wifi, name = `"${w.ssid}"`, heard = scan(net, k).filter(x => x.ssid === w.ssid), mine = heard.filter(x => w.band === 'auto' || x.band === w.band);
  if (!w.ssid) return { why: 'no network is chosen' }; if (!mine.length) return { why: heard.length ? `it may use only ${BANDS[w.band].t}, and no access point offers ${name} there` : `no access point offers a network called ${name}` };
  const near = mine.filter(x => x.rssi >= LIMIT); if (!near.length) return { why: `${name} is too weak here (${mine[0].rssi} dBm)`, rssi: mine[0].rssi };
  const can = near.filter(x => !(d.wifi.old && x.sec === 'wpa3')); if (!can.length) return { why: `${name} accepts only WPA3, and this older laptop knows only WPA2` };
  const ok = can.filter(x => x.sec === 'open' || x.pass === w.pass); if (!ok.length) return { why: `the password for ${name} is not the one of the access point` };
  const score = x => x.rssi + (x.band === '5' && x.rssi >= GOOD ? 10 : 0), c = ok.reduce((a, b) => (score(b) > score(a) ? b : a));
  return { ...c, ...air(net, c, d), auth: c.sec === 'open' ? 'Open' : c.sec === 'wpa2' || d.wifi.old ? 'WPA2-Personal' : 'WPA3-Personal' };
}
/* Windows shows a percentage: 100% from -50 dBm up, 0% from -100 dBm down. */
export const percent = rssi => Math.max(0, Math.min(100, 2 * (rssi + 100)));
export const quality = a => (a.rssi >= GOOD && a.sinr >= 20 ? ['ok', 'Strong'] : a.sinr >= 20 || a.loss < .05 ? ['mid', 'Fair'] : a.rssi >= GOOD ? ['bad', 'Disturbed'] : ['bad', 'Weak']);

/* The settings of an access point or a laptop under the names that the forms of wifipanel.js give their fields. */
export const FIELD = {
  ...Object.fromEntries(BAND_IDS.flatMap(b => [[`on${b}`, [d => d.radios[b], 'on']], [`ch${b}`, [d => d.radios[b], 'ch', Number]], [`pw${b}`, [d => d.radios[b], 'power']]])),
  ...Object.fromEntries([0, 1].flatMap(i => { const s = d => (d.ssids[i] ||= { name: '', sec: 'wpa2', pass: '', vlan: 0 }); return [[`n${i}`, [s, 'name']], [`sec${i}`, [s, 'sec']], [`pass${i}`, [s, 'pass']], [`vlan${i}`, [s, 'vlan', Number]]]; })),
  ssid: [d => d.wifi, 'ssid'], wpass: [d => d.wifi, 'pass'], band: [d => d.wifi, 'band'],
};
export const setField = (d, k, v) => { const [o, p, f = x => x] = FIELD[k]; o(d)[p] = f(v); };
