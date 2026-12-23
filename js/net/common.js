// Small helpers shared by every simulated shell.
export const pad = (s, n) => String(s ?? '').padEnd(n);
export const lpad = (s, n) => String(s ?? '').padStart(n);
export const ERR = '\u0001'; // line prefix: render as error
export const DIM = '\u0002'; // line prefix: render muted
export const err = t => String(t).split('\n').map(l => ERR + l).join('\n');
export const dim = t => String(t).split('\n').map(l => DIM + l).join('\n');
export const wait = ms => ({ wait: ms });

// Split a command line into words, honouring quotes.
export function words(line) {
  const out = []; let cur = '', q = null, any = false;
  for (const ch of line) {
    if (q) { if (ch === q) q = null; else cur += ch; continue; }
    if (ch === '"' || ch === "'") { q = ch; any = true; continue; }
    if (/\s/.test(ch)) { if (cur || any) out.push(cur); cur = ''; any = false; continue; }
    cur += ch;
  }
  if (cur || any) out.push(cur);
  return out;
}

export const macDash = m => m.includes('.') ? m.replace(/\./g, '').match(/../g).join('-').toUpperCase() : m.replace(/:/g, '-').toUpperCase();
export const macColon = m => macDash(m).toLowerCase().replace(/-/g, ':');
export const macCisco = m => macDash(m).toLowerCase().replace(/-/g, '').match(/.{4}/g).join('.');

// Render rows as an aligned text table with a dashed underline row.
export function table(cols, rows, { sep = ' ', under = '-' } = {}) {
  const w = cols.map((c, i) => Math.max(c.length, ...rows.map(r => String(r[i] ?? '').length)));
  const line = r => r.map((v, i) => i === r.length - 1 ? String(v ?? '') : pad(v, w[i])).join(sep).replace(/\s+$/, '');
  return [line(cols), line(w.map(n => under.repeat(n))), ...rows.map(line)].join('\n');
}

export function jitter(ms) { return Math.max(0, Math.round(ms + (Math.random() - .4) * Math.max(1, ms * .25))); }

// Fake but consistent IPv6 link-local from a MAC (EUI-64-ish, randomised like Windows privacy).
export function linkLocal(mac, idx) {
  const h = macDash(mac).replace(/-/g, '').toLowerCase();
  return `fe80::${h.slice(0, 4)}:${h.slice(4, 6)}ff:fe${h.slice(6, 8)}:${h.slice(8, 12)}` + (idx ? '%' + idx : '');
}
