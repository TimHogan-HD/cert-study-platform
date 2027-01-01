// Draws the network map of a simulation for the room it gets, at full size wherever that fits.
// Wide: devices above, zones in a row along the bottom. Narrow: one list, with a line down the side to each device.
import { measure, halve } from './diagram-layout.js';

const SANS = 'Geist,system-ui,sans-serif', LABEL = `600 14px ${SANS}`, SUB = `400 12.5px ${SANS}`, LINK = `500 12.5px ${SANS}`, ZONE = `650 13px ${SANS}`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const PAD = 12, GAP = 10, ROW = 50, TALL = 88; // map margin, space between boxes, height of a box with its icon beside or above the text
const even = n => Math.ceil(n / 2) * 2;
const textW = n => Math.max(measure(n.label, LABEL), n.sub ? measure(n.sub, SUB) : 0);

/* Returns { h, zones:[{x,y,w,h,lines,ly}], nodes:[{...node,x,y,w,h,beside}], links:[{d,text,x,y}] }. x and y are top left corners. */
function layout(D, width, tight) { // tight: 1 as drawn, less to move the rows closer together
  const zones = (D.zones || []).map(z => ({ ...z, low: z.y >= 200, y: z.y * tight, h: z.h * tight })), nodes = D.nodes.map(n => ({ ...n, cx: n.x, cy: n.y * tight }));
  const N = Object.fromEntries(nodes.map(n => [n.id, n]));
  for (const z of zones) z.in = nodes.filter(n => n.cx > z.x && n.cx < z.x + z.w && n.cy > z.y && n.cy < z.y + z.h);
  const core = nodes.filter(n => !zones.some(z => z.in.includes(n)));
  const top = zones.filter(z => !z.low), low = zones.filter(z => z.low);
  const links = D.links.map(([a, b, text]) => ({ a: N[a], b: N[b], text }));
  return width < 480 ? narrow() : wide();

  function wide() {
    for (const n of core) { n.beside = true; n.w = even(textW(n) + 62); n.h = ROW; n.x = Math.round(n.cx / D.w * width - n.w / 2); n.y = Math.round(n.cy - ROW / 2); }
    for (const z of zones) {
      for (const n of z.in) { n.w = even(Math.max(76, textW(n) + 18)); n.h = TALL; }
      z.row = z.in.reduce((s, n) => s + n.w + GAP, GAP);
      z.need = Math.max(z.row, even(Math.max(...halve(z.label).map(t => measure(t, ZONE))) + 24)); // its name fits on two lines at the least
    }
    // The bottom row shares the spare width in proportion to what each zone holds.
    const free = (width - 2 * PAD - GAP * (low.length - 1) - low.reduce((s, z) => s + z.need, 0)) / low.reduce((s, z) => s + z.in.length, 0);
    if (free < 0) return narrow();
    let x = PAD;
    for (const z of low) { z.w = Math.floor(z.need + free * z.in.length); z.x = x; x += z.w + GAP; }
    for (const z of top) { z.x = PAD; z.w = Math.max(z.need, Math.round(z.w / D.w * width)); }
    for (const z of zones) z.lines = measure(z.label, ZONE) > z.w - 24 ? halve(z.label) : [z.label];
    const foot = 16 * Math.max(...low.map(z => z.lines.length)) + 14;
    for (const z of zones) {
      const f = low.includes(z) ? foot : 16 * z.lines.length + 14, head = low.includes(z) ? 56 : 14;
      if (top.includes(z)) z.y = Math.round(z.in[0].cy - TALL / 2 - head);
      z.h = head + TALL + f; z.ly = z.y + z.h - 14 - 16 * (z.lines.length - 1);
      const spare = (z.w - z.row) / z.in.length;
      let at = z.x + GAP + spare / 2;
      for (const n of z.in) { n.x = Math.round(at); n.y = z.y + head; at += n.w + GAP + spare; }
    }
    for (const l of links) {
      const { a, b } = l, ax = a.x + a.w / 2, bx = b.x + b.w / 2;
      if (Math.abs(a.cy - b.cy) < 10) { const y = a.beside ? a.y + a.h / 2 : b.y + b.h / 2; l.d = `M${a.x + a.w} ${y}H${b.x}`; const z = top.find(t => t.in.includes(a)); l.x = ((z ? z.x + z.w : a.x + a.w) + b.x) / 2; l.y = y; // clear of the zone's edge
        const w = l.text ? even(measure(l.text, LINK) + 12) : 0, from = z ? z.x + z.w : a.x + a.w; if (w > b.x - from - 2) { l.x = from + 6 + w / 2; l.y = b.y + b.h + 16; } } // no room between the two: below the box it leads to
      else if (Math.abs(ax - bx) < 2) { l.d = `M${ax} ${a.y + a.h}V${b.y}`; l.x = ax; l.y = (a.y + a.h + b.y) / 2; }
      else { const bus = low[0].y - 20; l.d = `M${ax} ${a.y + a.h}V${bus}H${bx}V${b.y}`; l.x = bx; l.y = low[0].y + 28; }
    }
    return { h: Math.max(...zones.map(z => z.y + z.h)) + PAD, zones, nodes, links };
  }

  function narrow() {
    const RAIL = 22, COL = 40, ROW = Math.round(50 - 30 * (1 - tight)), low_ = n => Math.round(n * (1 - 1.6 * (1 - tight))); let y = PAD;
    const row = (n, x, w) => { n.beside = true; n.x = x; n.y = y; n.w = w; n.h = ROW; y += ROW; };
    const zone = (z, x) => {
      z.x = x; z.w = width - x - 8; z.y = y; z.lines = measure(z.label, ZONE) > z.w - 24 ? halve(z.label) : [z.label]; z.ly = y + 20; y += 14 + 16 * z.lines.length;
      for (const n of z.in) { row(n, x + 8, z.w - 16); y += low_(8); }
      z.h = y - z.y;
    };
    for (const z of top) { zone(z, 8); y += Math.max(26, low_(36)); }
    core.sort((a, b) => a.cy - b.cy);
    core.forEach((n, i) => { if (i) y += Math.max(26, low_(40)); row(n, 8, even(Math.max(120, textW(n) + 66))); });
    for (const z of low) { y += low_(14); zone(z, 38); }
    for (const l of links) {
      const { a, b } = l;
      if (low.some(z => z.in.includes(b))) { l.d = `M${RAIL} ${a.y + a.h}V${b.y + ROW / 2}H${b.x}`; b.port = l.text; l.text = ''; }
      else { l.d = `M${COL} ${a.y + a.h}V${b.y}`; const z = top.find(t => t.in.includes(a)); l.y = ((z ? z.y + z.h : a.y + a.h) + b.y) / 2; }
      if (l.text) l.x = Math.max(COL, even(measure(l.text, LINK) + 12) / 2 + 4);
    }
    return { h: y + PAD, zones, nodes, links };
  }
}

/* room is the height there is. A higher map first moves its rows closer together, and then gets smaller as a whole. */
export function drawMap(D, width, room, icons, canOpen) {
  let L = layout(D, width, 1); for (let k = .95; L.h > room && k > .7; k -= .05) L = layout(D, width, k);
  const p = n => Math.round(n) + .5;
  const zones = L.zones.map(z => `<g class="sim-zone"><rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="10"/>${z.lines.map((t, i) => `<text x="${z.x + 12}" y="${z.ly + 16 * i}">${esc(t)}</text>`).join('')}</g>`).join('');
  const lines = L.links.map(l => `<path class="sim-link" d="${l.d}"/>`).join('');
  const tags = L.links.filter(l => l.text).map(l => { const w = even(measure(l.text, LINK) + 12); return `<g class="sim-ll"><rect x="${Math.round(l.x - w / 2)}" y="${Math.round(l.y - 10)}" width="${w}" height="20" rx="5"/><text x="${l.x}" y="${l.y + 4.5}">${esc(l.text)}</text></g>`; }).join('');
  const nodes = L.nodes.map(n => {
    const open = canOpen(n.id), ty = n.beside ? n.y + n.h / 2 - 25 + (n.sub ? 21 : 30) : n.y + (n.sub ? 58 : 66), tx = n.beside ? n.x + 50 : n.x + n.w / 2;
    const ic = n.beside ? [n.x + 26, n.y + n.h / 2] : [n.x + n.w / 2, n.y + (n.sub ? 25 : 30)];
    return `<g class="sim-node${open ? ' click' : ''}${n.beside ? ' beside' : ''}" data-n="${n.id}"${open ? ` tabindex="0" role="button" aria-label="Open ${esc(n.label)}"` : ''}>
      <rect class="sim-hit" x="${p(n.x)}" y="${p(n.y)}" width="${n.w - 1}" height="${n.h - 1}" rx="9"/><g class="sim-ic" transform="translate(${ic})">${icons[n.icon] || icons.pc}</g>
      <text x="${tx}" y="${ty}">${esc(n.label)}</text>${n.sub ? `<text class="sub" x="${tx}" y="${ty + 18}">${esc(n.sub)}</text>` : ''}${n.port ? `<text class="sub port" x="${n.x + n.w - 12}" y="${n.y + n.h / 2 + 5}">${esc(n.port)}</text>` : ''}</g>`;
  }).join('');
  const fit = Math.min(1, (room || L.h) / L.h);
  return `<svg class="sim-map" width="${Math.floor(width * fit)}" height="${Math.floor(L.h * fit)}" viewBox="0 0 ${width} ${L.h}" role="img" aria-label="${esc(D.title || 'Network diagram')}">${zones}${lines}${tags}${nodes}</svg>`;
}
