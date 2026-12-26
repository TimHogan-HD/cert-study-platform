// Places a diagram's boxes, group names and link labels at the size they are drawn, so text is never scaled down.
// In:  a view { nodes:[{id,x,y,label,sub}], edges:[[a,b,label?]], groups:[{x,y,w,h,label,lb?}] } and the width available.
// Out: the same view with final positions, each node's box (w, h, lines of sub), and a spot for every label that is
//      clear of boxes, borders, other labels and other links.
const SANS = 'Geist,system-ui,sans-serif', MONO = '"Geist Mono",monospace';
export const FONT = { label: `600 14px ${SANS}`, sub: `400 12.5px ${MONO}`, link: `500 12.5px ${SANS}`, group: `650 13.5px ${SANS}` };
let ctx;
export function measure(text, font) { ctx = ctx || document.createElement('canvas').getContext('2d'); ctx.font = font; return ctx.measureText(text).width; }

const even = n => Math.ceil(n / 2) * 2;
const PLATE = 20, ROOM = 40; // height of a link label, and the least length of vertical link that shows line on both sides of it

/* Split text into two lines of similar length at a space. */
export function halve(text) {
  let best = null;
  for (let i = text.indexOf(' '); i > 0; i = text.indexOf(' ', i + 1)) { const d = Math.max(i, text.length - i - 1); if (!best || d < best.d) best = { d, i }; }
  return best ? [text.slice(0, best.i).replace(/ ·$/, ''), text.slice(best.i + 1).replace(/^· /, '')] : [text];
}
function size(n) {
  const sub = Math.max(0, ...n.lines.map(l => measure(l, FONT.sub)));
  n.w = even(Math.max(n.minW || 0, measure(n.label, FONT.label), sub) + 26);
  n.h = n.lines.length ? 26 + 16 * n.lines.length : 32;
}
const boxOf = n => [n.x - n.w / 2, n.y - n.h / 2, n.x + n.w / 2, n.y + n.h / 2];
const hits = (a, b, gap = 0) => Math.min(a[2], b[2]) - Math.max(a[0], b[0]) > -gap && Math.min(a[3], b[3]) - Math.max(a[1], b[1]) > -gap;
const inside = (b, g) => (b[0] + b[2]) / 2 > g.x && (b[0] + b[2]) / 2 < g.x + g.w && (b[1] + b[3]) / 2 > g.y && (b[1] + b[3]) / 2 < g.y + g.h;

/* The part of the segment a-b inside a box, as fractions of its length, or null. */
function clip(a, b, r) {
  let t0 = 0, t1 = 1; const dx = b.x - a.x, dy = b.y - a.y;
  for (const [p, q] of [[-dx, a.x - r[0]], [dx, r[2] - a.x], [-dy, a.y - r[1]], [dy, r[3] - a.y]]) {
    if (Math.abs(p) < 1e-6) { if (q < 0) return null; } else if (p < 0) t0 = Math.max(t0, q / p); else t1 = Math.min(t1, q / p);
  }
  return t1 > t0 ? [t0, t1] : null;
}

export function layoutDiagram(view, width, narrow) {
  const nodes = view.nodes.map(n => ({ ...n, minW: n.w, lines: n.sub ? [n.sub] : [] })), N = Object.fromEntries(nodes.map(n => [n.id, n]));
  const groups = (view.groups || []).map(g => ({ ...g }));
  const labels = view.edges.map(([a, b, text], i) => ({ i, a: N[a], b: N[b], text })).filter(l => l.text).map(l => ({ ...l, w: even(measure(l.text, FONT.link) + 12), h: PLATE }));
  nodes.forEach(size);
  const pad = narrow ? 8 : 14, avail = width - 2 * pad;
  for (const g of groups) { g.in = nodes.filter(n => inside(boxOf(n), g)); g.depth = groups.filter(o => o !== g && o.x >= g.x && o.y >= g.y && o.x + o.w <= g.x + g.w && o.y + o.h <= g.y + g.h).length ? 1 : 0; }

  // 1. Fit the width. Boxes keep their size and only move closer, in proportion, so columns stay lined up.
  const side = n => { const g = groups.filter(o => o.in.includes(n)); return g.length ? 8 + 8 * Math.max(...g.map(o => o.depth)) : 0; };
  const left = n => n.w / 2 + side(n), extent = () => { let a = 1e9, b = -1e9; for (const n of nodes) { a = Math.min(a, n.x - left(n)); b = Math.max(b, n.x + left(n)); } for (const g of groups) { a = Math.min(a, g.x); b = Math.max(b, g.x + g.w); } return [a, b]; };
  const atX = new Map([...nodes, ...groups].map(o => [o, [o.x, o.w]]));
  const fitWidth = () => {
    for (const n of nodes) n.x = atX.get(n)[0];
    for (const g of groups) [g.x, g.w] = atX.get(g);
    const [x0, x1] = extent();
    if (x1 - x0 <= avail) return;
    let k = 1;
    for (const p of nodes) for (const q of nodes) if (q.x > p.x) k = Math.min(k, (avail - left(p) - left(q)) / (q.x - p.x));
    k = Math.max(k, .2);
    const lo = Math.max(...nodes.map(n => left(n) - n.x * k)), hi = Math.min(...nodes.map(n => avail - left(n) - n.x * k));
    for (const n of nodes) n.x = Math.round(n.x * k + (lo + hi) / 2);
    for (const g of groups) {
      if (!g.in.length) continue;
      const m = 8 + 8 * g.depth, wide = g.w > (x1 - x0) * .85, inner = wide && groups.some(o => o !== g && o.depth && o.in.includes(g.in[0])) ? 8 : 0;
      const a = wide ? inner : Math.min(...g.in.map(n => n.x - n.w / 2)) - m, b = wide ? avail - inner : Math.max(...g.in.map(n => n.x + n.w / 2)) + m;
      const more = Math.max(0, measure(g.label, FONT.group) + 20 - (b - a)) / 2;
      g.x = Math.round(a - more); g.w = Math.round(b + more) - g.x;
    }
  };
  // A long sub goes on two lines when its box has little room beside its neighbour, or no room for the label between them.
  // A phone layout can also name the boxes to wrap.
  const wrap = list => { for (const n of list) { n.lines = halve(n.sub); size(n); } fitWidth(); };
  const gap = (a, b) => Math.abs(a.x - b.x) - (a.w + b.w) / 2, level = (a, b) => a !== b && Math.abs(a.y - b.y) < 30;
  const long = n => n.lines.length === 1 && n.w > 110;
  fitWidth();
  if (narrow && view.wrap) wrap(nodes.filter(n => view.wrap.includes(n.id)));
  wrap(nodes.filter(n => long(n) && (nodes.some(m => level(m, n) && gap(m, n) < 20) || labels.some(l => (l.a === n || l.b === n) && level(l.a, l.b) && gap(l.a, l.b) < l.w + 20))));

  // 2. Make room by moving things down: boxes that collide, links too short for their label, and group names.
  const down = (from, by, above = 26) => {
    for (const n of nodes) if (n.y - n.h / 2 >= from) n.y += by;
    for (const g of groups) { if (g.y >= from - above) g.y += by; else if (g.y + g.h >= from) g.h += by; }
  };
  const right = (from, by) => {
    for (const n of nodes) if (n.x - n.w / 2 >= from) n.x += by;
    for (const g of groups) { if (g.x >= from - 26) g.x += by; else if (g.x + g.w >= from) g.w += by; }
  };
  const slack = () => { const [a, b] = extent(); return avail - (b - a); };
  for (let it = 0, moved = true; it < 60 && moved; it++) {
    moved = false;
    for (const a of nodes) for (const b of nodes) {
      if (a === b || a.y > b.y || (a.y === b.y && a.x >= b.x) || !hits(boxOf(a), boxOf(b), 6)) continue;
      const need = Math.ceil(a.y + a.h / 2 + 12 - (b.y - b.h / 2)), t = b.y;
      for (const n of nodes) if (n === b || (n.y > a.y && n.y >= t)) n.y += need;
      for (const g of groups) { if (g.y >= t - 20) g.y += need; else if (g.y + g.h >= t - 20) g.h += need; }
      moved = true;
    }
    for (const l of labels) {
      const [t, b] = l.a.y < l.b.y ? [l.a, l.b] : [l.b, l.a], gapY = b.y - b.h / 2 - (t.y + t.h / 2);
      const [p, q] = l.a.x < l.b.x ? [l.a, l.b] : [l.b, l.a], gapX = q.x - q.w / 2 - (p.x + p.w / 2);
      if (gapY > 0 && gapY >= gapX && gapY < ROOM) { down(b.y - b.h / 2, ROOM - gapY); moved = true; }
      else if (gapX > 0 && gapY <= 0 && gapX < l.w + 20) { const by = Math.min(Math.ceil(l.w + 20 - gapX), Math.floor(slack())); if (by > 0) { right(q.x - q.w / 2, by); moved = true; } }
    }
  }
  // A group's border clears its boxes, and leaves a strip for the name above them (or below them, with lb).
  for (const g of [...groups].sort((a, b) => a.depth - b.depth || a.y - b.y)) {
    if (!g.in.length) continue;
    const top = Math.min(...g.in.map(n => n.y - n.h / 2)), end = Math.max(...g.in.map(n => n.y + n.h / 2));
    if (!g.lb && top - g.y < 28) { const by = Math.ceil(28 - (top - g.y)); down(top, by, 0); }
    if (g.lb && g.y + g.h - end < 28) { const was = g.y + g.h, by = Math.ceil(28 - (was - end)); down(was + 1, by); if (g.y + g.h === was) g.h += by; }
    if (!g.lb && g.y + g.h - end < 10 && g.y + g.h > end - 12) g.h = end + 10 - g.y;
  }
  nodes.forEach(n => { n.x = Math.round(n.x); n.y = Math.round(n.y); });

  // 3. Names and labels: score a few spots each and take the clearest.
  const links = view.edges.map(([a, b]) => [N[a], N[b]]), boxes = nodes.map(boxOf), taken = [];
  const borders = groups.flatMap(g => { const a = { x: g.x, y: g.y }, b = { x: g.x + g.w, y: g.y }, c = { x: g.x + g.w, y: g.y + g.h }, d = { x: g.x, y: g.y + g.h }; return [[a, b], [b, c], [c, d], [d, a]]; });
  const cost = (r, own) => boxes.filter(b => hits(b, r, 3)).length * 400 + taken.filter(b => hits(b, r, 3)).length * 300 + links.filter((l, i) => i !== own && clip(l[0], l[1], r)).length * 60 + borders.filter(l => clip(l[0], l[1], r)).length * 80;
  for (const g of groups) {
    const w = measure(g.label, FONT.group), h = 18; let best = null;
    for (const low of g.lb ? [1, 0] : [0, 1]) for (let x = g.x + 10; x === g.x + 10 || x + w <= g.x + g.w - 10; x += 8) {
      const y = low ? g.y + g.h - h - 5 : g.y + 5, r = [x, y, x + w, y + h], c = cost(r, -1) + (x - g.x) * .05 + (low !== (g.lb ? 1 : 0) ? 40 : 0);
      if (!best || c < best.c) best = { c, r };
    }
    g.at = best.r; taken.push(best.r);
  }
  for (const l of labels.sort((p, q) => Math.hypot(p.a.x - p.b.x, p.a.y - p.b.y) - Math.hypot(q.a.x - q.b.x, q.a.y - q.b.y))) {
    const { a, b, w, h } = l, dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, s = (clip(a, b, boxOf(a)) || [0, 0])[1], e = (clip(a, b, boxOf(b)) || [1, 1])[0];
    let best = null;
    for (const f of [.5, .44, .56, .38, .62, .3, .7, .22, .78]) for (const off of [0, 1, -1]) {
      const t = s + (e - s) * f, reach = off ? (w / 2 * Math.abs(dy) + h / 2 * Math.abs(dx)) / len + 3 : 0;
      const x = Math.round(a.x + dx * t - dy / len * reach * off), y = Math.round(a.y + dy * t + dx / len * reach * off), r = [x - w / 2, y - h / 2, x + w / 2, y + h / 2];
      const on = off ? null : clip(a, b, r), stub = on ? Math.min(on[0] - s, e - on[1]) * len : 99;
      const c = cost(r, off ? -1 : l.i) + (stub < 7 ? 90 : 0) + Math.abs(f - .5) * 30 + (off ? 45 : 0);
      if (!best || c < best.c) best = { c, x, y, r };
    }
    l.x = best.x; l.y = best.y; taken.push(best.r);
  }

  let bx0 = 1e9, by0 = 1e9, bx1 = -1e9, by1 = -1e9;
  for (const [a, b, c, d] of [...boxes, ...taken, ...groups.map(g => [g.x, g.y, g.x + g.w, g.y + g.h])]) { bx0 = Math.min(bx0, a); by0 = Math.min(by0, b); bx1 = Math.max(bx1, c); by1 = Math.max(by1, d); }
  bx0 = Math.floor(bx0) - pad; by0 = Math.floor(by0) - 14;
  return { ...view, nodes, groups, labels, vb: [bx0, by0, Math.ceil(bx1) + pad - bx0, Math.ceil(by1) + 14 - by0] };
}
