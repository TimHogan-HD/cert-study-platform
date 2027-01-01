// Portal labs: practice copies of admin portals, with tasks like those in an exam lab. A course lists its labs in the
// catalog (`labs`), and a lab is data only. The page has a menu, lists, detail pages and forms, and changes a copy of
// the lab's `state`. Tasks are checked against that state, so every way that leads to the right result counts.
//
// lab:   { id, title, obj, mins, portal, brief (HTML), state, nav: [[group, [[page id, label]]]], start: page id,
//          pages: { id: page }, blades: { id: blade }, tasks, keep }
//          `last: true` puts a lab that covers several domains after all others.
// page:  { title, text (HTML), html: s => HTML, facts: s => [[label, value]], kql: starting query, acts: [act],
//          list: { from: key of an array in the state, cols: [[label, key or (row, s) => text]], name: key, empty },
//          row: { html: (row, s) => HTML, acts: [act] }, form: blade id (a settings page) }
// act:   { l: label, blade: id } or { l, do: (row, s) => message }, with an optional when: (row, s) => boolean
// blade: { title, text, save: button label, steps: [{ t, text, f: [field] }],
//          into: state key (a new row) or bind: state key (an object); opened from a row, it edits that row,
//          check: (values, s, row) => what is wrong, or '', done: message, after: (s, values, row) => {} }
// field: { k, l, type: text | pick | many | toggle | kql, o: [options] or s => [options], def, help, ph, opt: true if it can
//          stay empty, show: values => boolean }
// task:  { t (HTML), obj, test: s => boolean, why: shown when right, hint: shown when not, how: [step] }
// step:  ['go', page id], ['row', name], ['act', label], ['set', field key, value], ['save']. tools/smoke.js follows them.
// keep:  [{ t, test }], things that were right before and must stay so.
import { store } from './store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const dot = id => id.replace('-', '.');
const list = (o, s) => (typeof o === 'function' ? o(s) : o || []);
const cell = (c, row, s) => { const x = typeof c === 'function' ? c(row, s) : row[c]; return Array.isArray(x) ? x.join(', ') || 'None' : x === true ? 'On' : x === false ? 'Off' : x ?? ''; };

// The steps of `how` in words, with the labels that the reader sees.
export function howText(lab, how) {
  let page = lab.pages[lab.start], blade = null;
  return how.map(([op, a, b]) => {
    if (op === 'go') { page = lab.pages[a]; blade = page.form && lab.blades[page.form]; const [g, l] = lab.nav.flatMap(([g, i]) => i.map(([id, l]) => [g, l, id])).find(x => x[2] === a); return `In the menu, open <b>${esc(g)} &gt; ${esc(l)}</b>.`; }
    if (op === 'row') return `Select <b>${esc(a)}</b>.`;
    if (op === 'act') { const act = [...page.acts || [], ...page.row?.acts || []].find(x => x.l === a); blade = act?.blade && lab.blades[act.blade]; return `Select <b>${esc(a)}</b>.`; }
    if (op === 'save') return `Select <b>${esc(blade.save || 'Save')}</b>.`;
    const st = blade.steps.find(x => x.f.some(f => f.k === a)), f = st.f.find(f => f.k === a), at = blade.steps.length > 1 ? `Under <b>${esc(st.t)}</b>: ` : '';
    if (f.type === 'kql') return `${at}enter this query for <b>${esc(f.l)}</b>:<pre class="po-pre">${esc(b)}</pre>`;
    return `${at}<b>${esc(f.l)}</b>: ${esc(f.type === 'toggle' ? (b ? 'On' : 'Off') : [].concat(b).join(', '))}.`;
  });
}

export function mountPortal(el, lab) {
  const s = structuredClone(lab.state), LISTS = Object.values(lab.pages).flatMap(p => p.list ? [p.list.from] : []);
  let at = lab.start, row = null, blade = null, from = null, vals = {}, step = 0;
  el.innerHTML = `<div class="po"><div class="po-top"><b>${esc(lab.portal)}</b><span>Practice copy</span></div>
<div class="po-tasks"><h2>Your tasks</h2><ol>${lab.tasks.map((t, i) => `<li data-t="${i}"><div>${t.t}</div><div class="po-fb"></div><details><summary>Show me how</summary><ol>${howText(lab, t.how).map(x => `<li>${x}</li>`).join('')}</ol></details></li>`).join('')}</ol>
<div class="po-chk"><button class="btn pri" data-a="check">Check my work</button><button class="btn" data-a="reset">Start over</button></div><div class="po-score" role="status"></div></div>
<nav class="po-nav" aria-label="Portal menu"><label>Go to<select>${lab.nav.map(([g, items]) => `<optgroup label="${esc(g)}">${items.map(([id, l]) => `<option value="${id}">${esc(l)}</option>`).join('')}</optgroup>`).join('')}</select></label>
<div class="po-menu">${lab.nav.map(([g, items]) => `<b>${esc(g)}</b>${items.map(([id, l]) => `<button data-p="${id}">${esc(l)}</button>`).join('')}`).join('')}</div></nav>
<div class="po-main"><div class="po-say" role="status"></div><div class="po-view"></div></div></div>`;
  const $ = q => el.querySelector(q), view = $('.po-view'), say = (t, bad) => { const m = $('.po-say'); m.className = `po-say${t ? bad ? ' bad' : ' ok' : ''}`; m.textContent = t || ''; };
  const go = id => { at = id; row = null; blade = null; say(''); draw(); };
  const acts = (a, r) => (a || []).map((x, i) => (x.when && !x.when(r, s) ? '' : `<button class="btn${i ? '' : ' pri'}" data-act="${i}">${esc(x.l)}</button>`)).join('');
  const act = (x, r) => { if (x.blade) return openBlade(x.blade, r); const m = x.do(r, s); if (r && !LISTS.some(k => s[k].includes(r))) row = null; draw(); say(m || 'Done.'); };

  function openBlade(id, r = null) {
    blade = lab.blades[id]; from = r; step = 0; vals = {};
    const old = r && !blade.into ? r : blade.bind ? s[blade.bind] : {};
    for (const f of blade.steps.flatMap(x => x.f)) vals[f.k] = structuredClone(old[f.k] ?? f.def ?? (f.type === 'many' ? [] : f.type === 'toggle' ? false : ''));
    say(''); draw();
  }
  function field(f) {
    const v = vals[f.k], o = list(f.o, s), id = `po-${f.k}`;
    const input = f.type === 'pick' ? `<select id="${id}"><option value="">Select...</option>${o.map(x => `<option${x === v ? ' selected' : ''}>${esc(x)}</option>`).join('')}</select>`
      : f.type === 'many' ? `<div class="po-many" role="group" aria-labelledby="${id}-l">${o.map(x => `<label><input type="checkbox" value="${esc(x)}"${v.includes(x) ? ' checked' : ''}><span>${esc(x)}</span></label>`).join('')}</div>`
      : f.type === 'toggle' ? `<label class="po-tog"><input type="checkbox" id="${id}"${v ? ' checked' : ''}><span>${v ? 'On' : 'Off'}</span></label>`
      : f.type === 'kql' ? `<textarea id="${id}" rows="8" spellcheck="false" autocapitalize="off">${esc(v)}</textarea><button type="button" class="btn sm" data-run>Run query</button><div class="po-out" tabindex="0" aria-label="Results"></div>`
      : `<input type="text" id="${id}" value="${esc(v)}" placeholder="${esc(f.ph || '')}" autocomplete="off" spellcheck="false">`;
    return `<div class="po-f" data-f="${f.k}"><label id="${id}-l"${f.type === 'many' ? '' : ` for="${id}"`}>${esc(f.l)}${f.opt ? ' <small>(optional)</small>' : ''}</label>${input}${f.help ? `<small>${esc(f.help)}</small>` : ''}</div>`;
  }
  async function query(q, out) {
    const { results } = await import('./kql/console.js');
    try { out.innerHTML = results(q); } catch (e) { out.innerHTML = `<p class="bad">${esc(e.message)}</p>`; }
  }
  function drawBlade(back) {
    const st = blade.steps, many = st.length > 1;
    view.innerHTML = `${back ? '<button class="btn sm" data-a="back">Cancel</button>' : ''}<h2>${esc(blade.title)}</h2>${blade.text ? `<p>${blade.text}</p>` : ''}
${many ? `<div class="po-steps">${st.map((x, i) => `<button data-s="${i}">${esc(x.t)}</button>`).join('')}</div>` : ''}
${st.map((x, i) => `<div data-step="${i}">${x.text ? `<p>${x.text}</p>` : ''}${x.f.map(field).join('')}</div>`).join('')}
<div class="po-bar">${many ? '<button class="btn" data-a="next">Next</button>' : ''}<button class="btn pri" data-a="save">${esc(blade.save || 'Save')}</button></div>`;
    const fields = st.flatMap(x => x.f), shown = f => !f.show || f.show(vals, s);
    const paint = () => {
      view.querySelectorAll('[data-step]').forEach(x => { x.hidden = +x.dataset.step !== step; });
      view.querySelectorAll('[data-s]').forEach(b => { b.classList.toggle('on', +b.dataset.s === step); b.setAttribute('aria-current', +b.dataset.s === step ? 'step' : 'false'); });
      for (const f of fields) view.querySelector(`[data-f="${f.k}"]`).hidden = !shown(f);
      const last = step === st.length - 1; if (many) { view.querySelector('[data-a=next]').hidden = last; view.querySelector('[data-a=save]').hidden = !last; }
    };
    for (const f of fields) {
      const box = view.querySelector(`[data-f="${f.k}"]`);
      box.oninput = () => {
        vals[f.k] = f.type === 'many' ? [...box.querySelectorAll('input:checked')].map(x => x.value) : f.type === 'toggle' ? box.querySelector('input').checked : box.querySelector('input,select,textarea').value;
        if (f.type === 'toggle') box.querySelector('.po-tog span').textContent = vals[f.k] ? 'On' : 'Off';
        say(''); paint();
      };
      const r = box.querySelector('[data-run]'); if (r) r.onclick = () => query(vals[f.k], box.querySelector('.po-out'));
    }
    view.querySelectorAll('[data-s]').forEach(b => { b.onclick = () => { step = +b.dataset.s; paint(); }; });
    if (many) view.querySelector('[data-a=next]').onclick = () => { step++; paint(); };
    if (back) view.querySelector('[data-a=back]').onclick = () => { blade = null; say(''); draw(); };
    view.querySelector('[data-a=save]').onclick = () => {
      const gap = fields.find(f => shown(f) && !f.opt && f.type !== 'toggle' && !(Array.isArray(vals[f.k]) ? vals[f.k].length : String(vals[f.k]).trim()));
      const wrong = gap ? `${gap.l} is still empty.` : blade.check?.(vals, s, from) || '';
      if (wrong) { if (gap) { step = st.findIndex(x => x.f.includes(gap)); paint(); } return say(wrong, true); }
      // A field that is not shown does not count, so its value is not saved.
      const v = Object.fromEntries(fields.map(f => [f.k, typeof vals[f.k] === 'string' ? vals[f.k].trim() : vals[f.k]]).map(([k, x]) => [k, shown(fields.find(f => f.k === k)) ? x : Array.isArray(x) ? [] : typeof x === 'boolean' ? false : '']));
      if (blade.into) s[blade.into].push(v); else Object.assign(blade.bind ? s[blade.bind] : from, v);
      const done = blade.done || 'Saved.'; blade.after?.(s, v, from);
      blade = null; draw(); say(done);
    };
    paint();
  }
  function draw() {
    const p = lab.pages[at];
    $('.po-nav select').value = at;
    el.querySelectorAll('[data-p]').forEach(b => { b.classList.toggle('on', b.dataset.p === at); b.setAttribute('aria-current', b.dataset.p === at ? 'page' : 'false'); });
    if (blade) return drawBlade(true);
    if (row) {
      view.innerHTML = `<button class="btn sm" data-a="back">Back to ${esc(p.title)}</button><h2>${esc(cell(p.list.name, row, s))}</h2><dl class="po-dl">${p.list.cols.map(([l, c]) => `<div><dt>${esc(l)}</dt><dd>${esc(cell(c, row, s))}</dd></div>`).join('')}</dl>${p.row?.html ? p.row.html(row, s) : ''}<div class="po-bar">${acts(p.row?.acts, row)}</div>`;
      view.querySelector('[data-a=back]').onclick = () => { row = null; say(''); draw(); };
      view.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => act(p.row.acts[b.dataset.act], row); });
      return;
    }
    if (p.form) { const id = p.form; openForm(id); return; }
    const rows = p.list ? s[p.list.from] : [];
    view.innerHTML = `<h2>${esc(p.title)}</h2>${p.text ? `<p>${p.text}</p>` : ''}${p.acts ? `<div class="po-bar">${acts(p.acts, null)}</div>` : ''}${p.facts ? `<dl class="po-dl">${p.facts(s).map(([l, x]) => `<div><dt>${esc(l)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>` : ''}${p.html ? p.html(s) : ''}
${p.list ? rows.length ? `<div class="scroll"><table class="t stk"><thead><tr>${p.list.cols.map(([l]) => `<th>${esc(l)}</th>`).join('')}</tr></thead><tbody>${rows.map((r, i) => `<tr>${p.list.cols.map(([l, c], k) => `<td data-l="${esc(l)}">${k ? esc(cell(c, r, s)) : `<button class="po-row" data-r="${i}">${esc(cell(c, r, s))}</button>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>` : `<p>${esc(p.list.empty || 'Nothing here yet.')}</p>` : ''}
${p.kql != null ? `<div class="po-f"><label for="po-q">Query</label><textarea id="po-q" rows="8" spellcheck="false" autocapitalize="off">${esc(p.kql)}</textarea><button class="btn sm" data-run>Run query</button><div class="po-out" tabindex="0" aria-label="Results"></div></div>` : ''}`;
    view.querySelectorAll('[data-act]').forEach(b => { b.onclick = () => act(p.acts[b.dataset.act], null); });
    view.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { row = rows[b.dataset.r]; say(''); draw(); }; });
    const r = view.querySelector('[data-run]'); if (r) r.onclick = () => query(view.querySelector('#po-q').value, view.querySelector('.po-out'));
  }
  // A settings page is a form that is always open. After saving, it shows the saved values.
  function openForm(id) { const msg = $('.po-say').textContent, b = lab.blades[id]; blade = b; from = null; step = 0; vals = {}; for (const f of b.steps.flatMap(x => x.f)) vals[f.k] = structuredClone(s[b.bind][f.k] ?? f.def ?? (f.type === 'many' ? [] : f.type === 'toggle' ? false : '')); drawBlade(false); if (msg) say(msg); }

  $('.po-nav select').onchange = e => go(e.target.value);
  el.querySelectorAll('[data-p]').forEach(b => { b.onclick = () => go(b.dataset.p); });
  $('[data-a=reset]').onclick = () => mountPortal(el, lab);
  $('[data-a=check]').onclick = () => {
    const res = lab.tasks.map(t => !!t.test(s)), broken = (lab.keep || []).filter(k => !k.test(s)), n = res.filter(Boolean).length;
    lab.tasks.forEach((t, i) => { const li = $(`[data-t="${i}"]`); li.className = res[i] ? 'ok' : 'bad'; li.querySelector('.po-fb').innerHTML = `<b>${res[i] ? 'Done.' : 'Not yet.'}</b> ${esc(res[i] ? t.why : t.hint)}`; });
    const pct = Math.round(n / (lab.tasks.length + broken.length) * 100);
    $('.po-score').innerHTML = `<b>${n} of ${lab.tasks.length} tasks done.</b>${broken.map(k => ` <span>You also changed something that was right: ${esc(k.t)}</span>`).join('')}`;
    store.set(st => { st.pbq = st.pbq || {}; const o = st.pbq[lab.id] || { best: 0 }; st.pbq[lab.id] = { best: Math.max(o.best, pct), last: pct, t: Date.now() }; });
  };
  draw();
}

/* ---------- the page that lists them ---------- */
export async function labsPage(v, cert) {
  const LABS = (await cert.labs()).slice().sort((a, b) => a.obj.localeCompare(b.obj)), page = cert.practice.find(p => p.id === 'labs');
  function all() {
    const st = store.get().pbq || {};
    const card = (q, i) => `<button class="pbq-card${st[q.id]?.best === 100 ? ' done' : ''}" data-id="${q.id}"><span class="pbq-n">Lab ${i + 1}</span><b>${esc(q.title)}</b><span class="pbq-k"><i style="background:light-dark(var(--t${q.obj[0]}),var(--n${q.obj[0]}))">${q.last ? 'All' : dot(q.obj)}</i>${q.tasks.length} tasks, about ${q.mins} min</span><span class="pbq-best">${st[q.id] ? `Best ${st[q.id].best}%` : 'Not started'}</span></button>`;
    v.innerHTML = `<div class="wrap" style="max-width:980px"><div class="head"><h1>${esc(page.t)}</h1><p class="lead">Do real jobs in a practice copy of the portal. Read the tasks, find the right page, and change the settings. Nothing here touches a real system.</p></div>
${cert.domains.map(d => { const q = LABS.filter(x => !x.last && +x.obj[0] === d.n); return q.length ? `<h2 class="pbq-h">${esc(d.name)}</h2><div class="pbq-cards">${q.map(card).join('')}</div>` : ''; }).join('')}
${LABS.some(x => x.last) ? `<h2 class="pbq-h">Everything together</h2><div class="pbq-cards">${LABS.filter(x => x.last).map(card).join('')}</div>` : ''}
<p class="ex-note">${esc(page.note || `Real portals have more pages and settings than these copies, and ${cert.exam.vendor} moves things now and then. The settings are real, but a label can read a little differently.`)}</p></div>`;
    v.querySelectorAll('[data-id]').forEach(b => { b.onclick = () => open(LABS.find(q => q.id === b.dataset.id)); });
  }
  function open(q) {
    v.innerHTML = `<div class="wrap" style="max-width:1240px"><div class="head"><button class="btn sm" data-a="list" style="justify-self:start">All labs</button><h1 style="margin-top:12px">${esc(q.title)}</h1><p class="lead">${q.brief}</p><p class="po-ls">Lessons: ${[...new Set([q.obj, ...q.tasks.map(t => t.obj)])].map(o => `<a href="#obj-${o}">${dot(o)}</a>`).join(', ')}</p></div><div class="po-host"></div></div>`;
    v.querySelector('[data-a=list]').onclick = () => { all(); scrollTo(0, 0); };
    mountPortal(v.querySelector('.po-host'), q);
    scrollTo(0, 0);
  }
  all();
}
