// Finds commands by key words or by what a reader wants to do. It knows no language: a course brings
//   COMMANDS  [[group, [[name, what it does], ...]], ...]
//   JOBS      [[goal, other words people use for it, script, note?], ...]
//   WORDS     ['words that mean the same', ...]
//   RULES     { skip: words to ignore, soft: words that count less, acts: name => what it does (keys of ACTS), plain: name => its words,
//             uses: script => the names in it, for names of several words }
// Nothing leaves the browser: it compares words, so the results are as good as the words in JOBS.
// `makeSearch` needs no page, so that check.js can ask it questions. `findBox` draws the search box.

const SKIP = new Set('a an the to of in on at by for from with without and or is are was be been do does did how can could i me my we our us you your it its this that these those there who which what when where why want wants need needs like would should please some somebody someone anybody anyone everybody person people user users command commands way so not no dont doesnt cant all any into out up off about as if has have had will just only them they their'.split(' '));
const stem = w => { w = w.replace(/['’]s?$/, ''); if (w.length > 4) w = w.replace(/ies$/, 'y').replace(/(ss|x|ch|sh)es$/, '$1').replace(/([^s])s$/, '$1'); if (w.length > 5) w = w.replace(/(ing|ed)$/, '').replace(/([^aeiouls])\1$/, '$1'); return w.length > 4 ? w.replace(/e$/, '') : w; };
const cut = s => String(s).replace(/([a-z\d])([A-Z])/g, '$1 $2').toLowerCase().replace(/\b(sign|log)[- ]?(in|on)\b/g, 'signin sign in').match(/[a-z\d]+/g) || [];

// What the reader wants to do with the thing. A command shows it with its verb, a job with its words.
const ACTS = {
  see: 'see get show list view display find look check who which count compare',
  make: 'create make new add build',
  change: 'change modify update configure adjust choose',
  allow: 'allow enable let permit activate on',
  stop: 'stop block prevent disable forbid deny ban restrict limit off dont without',
  give: 'give assign grant apply put',
  drop: 'remove delete take away unassign revoke erase kick',
  back: 'restore recover undelete undo bring back',
};
const ACT = new Map(Object.entries(ACTS).flatMap(([k, v]) => v.split(' ').map(w => [stem(w), k])));
const actsOf = text => new Set(cut(text).map(t => ACT.get(stem(t))).filter(Boolean));

// One letter wrong, missing, extra, or swapped with its neighbour.
function near(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0; while (i < a.length && a[i] === b[i]) i++;
  const x = a.slice(i), y = b.slice(i);
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

export function makeSearch({ COMMANDS, JOBS = [], WORDS = [], RULES = {} }) {
  const { acts: does = () => '', plain = n => n } = RULES, skip = new Set([...SKIP, ...(RULES.skip || '').split(' ')]), soft = new Set((RULES.soft || '').split(' '));
  const same = new Map();
  for (const line of WORDS) { const g = [...new Set(line.split(' ').map(stem))]; for (const w of g) same.set(w, new Set([...(same.get(w) || []), ...g])); }
  const doc = (item, fields) => { const w = new Map(); for (const [text, v] of fields) for (const t of cut(plain(text))) { const k = stem(t); if (!skip.has(t)) w.set(k, Math.max(w.get(k) || 0, v)); } return { item, w }; };
  const names = new Map(COMMANDS.flatMap(([, list]) => list).map(c => [c[0].toLowerCase(), c]));
  const used = RULES.uses || (script => [...new Set(script.match(/[a-z][\w-]*/gi) || [])].filter(x => names.has(x.toLowerCase())));
  const jobs = JOBS.map(j => ({ ...doc(j, [[j[0], 3], [j[1], 2], [used(j[2]).join(' '), 1.2]]), acts: actsOf(j[0]), more: actsOf(j[1]), text: ` ${cut(j[0] + ' ' + j[1]).join(' ')} `, title: cut(j[0]).filter(t => !skip.has(t) && !ACT.has(stem(t))).map(stem) }));
  const cmds = COMMANDS.flatMap(([group, list]) => list.map(c => ({ ...doc(c, [[c[0], 3], [c[1], 1.5], [group, 1.2]]), acts: new Set(does(c[0]).split(' ').filter(Boolean)) })));
  const seen = new Map(); for (const d of [...jobs, ...cmds]) for (const k of d.w.keys()) seen.set(k, (seen.get(k) || 0) + 1);
  const all = [...seen.keys()], total = jobs.length + cmds.length, rare = k => Math.log(1 + total / (seen.get(k) || 1));

  // The words to look for: each has the forms that count for it, with how sure each form is.
  function parse(text) {
    const raw = cut(text.replace(/who['’]s/gi, 'who is').replace(/get rid of/gi, 'remove').replace(/\b(can['’]?t|can ?not|why)\b/gi, 'cannot')), acts = actsOf(raw.join(' ')), forms = [];
    raw.forEach((t, i) => {
      const k = stem(t), act = ACT.has(k); if (skip.has(t) || (t.length < 2 && !/\d/.test(t))) return;
      const f = new Map([[k, 1]]);
      for (const x of same.get(k) || []) if (x !== k) f.set(x, 0.75);
      if (!seen.has(k)) {
        // The last word may still be half typed.
        if (t.length > 2) for (const x of all) if (x.startsWith(t) || x.startsWith(k)) f.set(x, i === raw.length - 1 ? 0.85 : 0.6);
        if (k.length > 3) for (const x of [...all, ...same.keys()]) if (near(k, x)) for (const y of [x, ...(same.get(x) || [])]) if (!f.has(y)) f.set(y, y === x ? 0.7 : 0.55);
      }
      forms.push({ act, f, soft: soft.has(t) ? 0.35 : 1 });
    });
    return { acts, forms, pairs: raw.slice(1).map((t, i) => ` ${raw[i]} ${t} `) };
  }
  function rank(docs, { acts, forms, pairs }, part = 0.45) {
    const things = forms.filter(x => !x.act), use = things.length ? things : forms;
    const weight = ({ f, soft }) => Math.max(...[...f].map(([x, s]) => (seen.has(x) ? rare(x) * s : 0)), 0.8) * soft, sum = use.reduce((n, x) => n + weight(x), 0);
    const found = docs.map(d => {
      let hit = 0, score = 0;
      for (const x of use) {
        let best = 0, ok = 0; for (const [k, s] of x.f) if (d.w.has(k)) { best = Math.max(best, d.w.get(k) * s); ok = 1; }
        hit += ok * weight(x); score += best * weight(x);
      }
      if (!hit) return { d, n: 0 };
      // Words of action decide between things that fit: "delete a team" against "bring back a deleted team".
      if (acts.size && things.length) {
        const both = [...acts].filter(a => d.acts.has(a)).length;
        score *= !d.title ? (both ? 1.35 : 0.7) : both ? 0.8 + 0.8 * both / new Set([...acts, ...d.acts]).size : [...acts].some(a => d.more.has(a)) ? 0.9 : 0.7;
      }
      if (d.title) {
        score *= 1 + 0.12 * pairs.filter(p => d.text.includes(p)).length;
        score *= 0.75 + 0.5 * d.title.filter(k => use.some(x => x.f.has(k))).length / (d.title.length || 1);
      }
      for (const x of forms) if (x.act && things.length) for (const [k, s] of x.f) if (d.w.has(k)) { score += 0.8 * s * d.w.get(k); break; }
      return { d, n: score * (hit / sum) ** 1.5 / (3 * sum), part: hit / sum };
    }).filter(r => r.n > 0 && r.part > part).sort((a, b) => b.n - a.n);
    // A long sentence has many words that no text knows. Then a smaller part of it must do.
    return found.length || part < 0.3 || forms.length < 4 ? found : rank(docs, { acts, forms, pairs }, 0.2);
  }
  return text => {
    const q = parse(text), top = (r, share, max) => r.filter(x => x.n >= r[0].n * share && x.n > 0.05).slice(0, max).map(x => x.d.item);
    // A command name, or the start of one with a hyphen, is a wish for that command, whatever else is there.
    const parts = text.toLowerCase().match(/[a-z][\w-]*/g) || [], alone = parts.length === 1;
    const typed = [...names].filter(([n]) => parts.some(p => (p.includes('-') ? n.startsWith(p) : alone && n === p))).map(([, c]) => c);
    // A name of several words, typed whole or from its start.
    const line = text.trim().toLowerCase().replace(/\s+/g, ' ');
    if (line.includes(' ')) typed.push(...[...names].filter(([n, c]) => n.startsWith(line) && !typed.includes(c)).map(([, c]) => c));
    if (typed.length && parts.some(p => p.includes('-'))) return { jobs: jobs.map(d => d.item).filter(j => typed.some(c => used(j[2]).some(u => u.toLowerCase() === c[0].toLowerCase()))).slice(0, 4), commands: typed.slice(0, 12) };
    if (!q.forms.length) return { jobs: [], commands: typed };
    const found = top(rank(jobs, q), 0.6, 5), first = found.slice(0, 1).flatMap(j => used(j[2])).map(n => names.get(n.toLowerCase()));
    return { jobs: found, commands: [...new Set([...typed, ...first, ...top(rank(cmds, q), 0.5, 8)])].slice(0, 10) };
  };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Draws the search box in `el`. While there is text in it, its results take the place of `rest` (the full list).
// `found` is what the results are called, `none` the text for no result, `where` a name => a small line under it, and `copy: false` leaves the
// Copy button out.
// o: { search, eg: example searches, hint: placeholder, intro: line above the scripts, code: script => HTML, pick: script => {} for "Try it", can: script => whether it runs here }
export function findBox(el, rest, o) {
  el.innerHTML = `<div class="cfind"><label for="cfindq">What do you want to do?</label><div class="cfind-in"><input id="cfindq" type="search" class="acr-q" autocomplete="off" spellcheck="false" placeholder="${esc(o.hint)}"><button type="button" class="btn" hidden>Clear</button></div>
<div class="cfind-eg"><span>Try</span>${o.eg.map(x => `<button type="button" class="btn">${esc(x)}</button>`).join('')}</div></div><p class="cfind-n" role="status"></p><p class="cfind-i" hidden>${esc(o.intro)}</p><div class="cfind-r"></div>`;
  const $ = s => el.querySelector(s), input = $('input'), clear = $('.cfind-in .btn'), out = $('.cfind-r'), say = $('.cfind-n'), intro = $('.cfind-i');
  const draw = () => {
    const text = input.value.trim(); clear.hidden = !input.value; rest.hidden = !!text; intro.hidden = true; out.innerHTML = ''; say.textContent = '';
    if (!text) return;
    const { jobs, commands } = o.search(text); intro.hidden = !jobs.length;
    const n = (k, one) => `${k} ${one}${k === 1 ? '' : 's'}`;
    say.textContent = jobs.length || commands.length ? [jobs.length && n(jobs.length, o.found || 'ready script'), commands.length && n(commands.length, 'command')].filter(Boolean).join(' and ') : o.none || 'Nothing found. Use other words for it, or name the thing, such as "guest", "recording" or "phone number".';
    out.innerHTML = jobs.map(([t, , q, note], i) => `<section class="cfind-j"><h3>${esc(t)}</h3>${o.code(q)}${note ? `<p>${esc(note)}</p>` : ''}<div class="cfind-b">${o.copy === false ? '' : `<button type="button" class="btn" data-copy="${i}">Copy</button>`}${o.can(q) ? `<button type="button" class="btn" data-try="${i}">Try it in the console</button>` : ''}</div></section>`).join('')
      + (commands.length ? `<section class="cfind-c"><h3>Commands for this</h3><dl>${commands.map(([c, d]) => `<div><dt><code>${esc(c)}</code></dt><dd>${esc(d)}${o.where ? `<small>${esc(o.where(c))}</small>` : ''}</dd></div>`).join('')}</dl></section>` : '');
    out.querySelectorAll('[data-try]').forEach(b => { b.onclick = () => o.pick(jobs[b.dataset.try][2]); });
    out.querySelectorAll('[data-copy]').forEach(b => { b.onclick = async () => { let ok = true; try { await navigator.clipboard.writeText(jobs[b.dataset.copy][2]); } catch { ok = false; } b.textContent = ok ? 'Copied' : 'Select it to copy'; setTimeout(() => { b.textContent = 'Copy'; }, 1800); }; });
  };
  input.oninput = draw;
  input.onkeydown = e => { if (e.key === 'Escape') { input.value = ''; draw(); } };
  clear.onclick = () => { input.value = ''; draw(); input.focus(); };
  el.querySelectorAll('.cfind-eg button').forEach(b => { b.onclick = () => { input.value = b.textContent; draw(); }; });
}
