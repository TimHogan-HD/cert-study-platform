// Three-way merge for saved progress. `base` is the copy both sides last agreed on, so a key
// missing from one side is a deletion if base had it and an addition on the other side if not.
// Nothing here names a field that must exist: new kinds of progress merge by the same rules.
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const stamp = x => (isObj(x) ? Math.max(x.t || 0, x.t ? x.ok || 0 : 0, x.due || 0) : 0);
const dated = x => Array.isArray(x) && x.every(e => isObj(e) && e.t);
const byTime = x => Object.fromEntries((x || []).map(e => [e.t, e]));
const TALLIES = ['best', 'runs', 'n'];

export function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a).filter(k => a[k] !== undefined), kb = Object.keys(b).filter(k => b[k] !== undefined);
  return ka.length === kb.length && ka.every(k => same(a[k], b[k]));
}

export function merge(base, a, b) {
  if (same(a, b) || same(b, base)) return a;
  if (same(a, base)) return b;
  // Both sides changed it. An edit beats a deletion.
  if (a == null || b == null) return a ?? b;
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (dated(a) && dated(b)) return Object.values(merge(dated(base) ? byTime(base) : {}, byTime(a), byTime(b))).sort((x, y) => x.t - y.t);
  if (!isObj(a) || !isObj(b)) return a;
  const from = isObj(base) ? base : {};
  // A record with a time on it (a quiz score, a card, the plan) comes whole from the newer side,
  // except that its tallies never go down and maps inside it still merge.
  if (stamp(a) || stamp(b)) {
    const [hi, lo] = stamp(b) > stamp(a) ? [b, a] : [a, b], m = { ...hi };
    for (const k of Object.keys(hi)) {
      if (TALLIES.includes(k) && lo[k] > hi[k]) m[k] = lo[k];
      else if (isObj(hi[k]) && isObj(lo[k])) m[k] = merge(from[k], hi[k], lo[k]);
    }
    return m;
  }
  const m = {};
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const v = merge(from[k], a[k], b[k]);
    if (v !== undefined) m[k] = v;
  }
  return m;
}
