// Figures of lesson 1.3a: route a source to its table, and switch on vault logs with Azure Policy.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const done = id => store.get().labs['src:' + id], keep = id => { if (!done(id)) store.set(s => { s.labs['src:' + id] = Date.now(); }); };

/* ---------- source, connector, table, rule ---------- */
// d: { title, groups: [[heading, [connector keys]]], conns: { key: name }, setups: { key: text },
//      sources: [{ id, t, q, name, rule: table the rule reads, want: [connector, setup], lands: { connector: [table, reason] }, not: { setup: reason }, note }], end }
export function verdict(d, x, conn, setup) {
  if (!conn) return { state: '', table: 'Waiting', rule: 'Waiting', head: 'Choose a connector', text: 'Then choose what has to be set up, and where.' };
  const right = conn === x.want[0], alt = x.lands?.[conn];
  if (!right && !alt) return { state: 'bad', table: 'Nothing arrives', rule: 'Silent', head: 'This connector does not read that source', text: `${d.conns[conn]} is made for something else. Ask what kind of thing the source is: a machine, an Azure resource, or a cloud service.` };
  if (!right) return { state: 'bad', table: alt[0], rule: `Silent: it reads ${x.rule}`, head: alt[0] === 'Nothing arrives' ? 'Not possible here' : 'Data arrives, but in the wrong place', text: alt[1], got: alt[0] !== 'Nothing arrives' };
  if (!setup) return { state: '', table: x.rule, rule: 'Waiting', head: 'The right connector', text: 'Now choose the setup. The connector alone brings no data.' };
  if (setup !== x.want[1]) return { state: 'bad', table: 'Nothing arrives', rule: 'Silent', head: 'The right connector, the wrong setup', text: x.not?.[setup] || 'This setup does not reach that source.' };
  return { state: 'ok', table: x.rule, rule: 'Works', head: 'The rule has its data', text: x.note, got: true };
}
export function route(el, d) {
  let cur = Math.max(0, d.sources.findIndex(x => !done(x.id))), conn = '', setup = '';
  const chips = (k, list, name) => `<div class="fm-o">${list.map(v => `<button data-k="${k}" data-v="${v}">${esc(name(v))}</button>`).join('')}</div>`;
  el.innerHTML = `<div class="fig l13a"><div class="bar"><b>${esc(d.title)}</b><span class="hintx">Make the rule work</span></div><div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Sources">${d.sources.map((x, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(x.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.sources.map((x, i) => `<div data-q="${i}"><p>${x.q}</p></div>`).join('')}</div></div>
<div class="l13a-w">${['Source', 'Connector', 'Table', 'Rule'].map((t, i) => `<div data-b="${i}"><small>${t}</small><b></b></div>`).join('')}</div><div class="kq-msg" role="status"></div>
<div class="l13a-s"><h4>1. Connector</h4>${d.groups.map(([h, ks]) => `<div><b>${esc(h)}</b>${chips('conn', ks, k => d.conns[k])}</div>`).join('')}<h4>2. Setup</h4><div><b>What you do</b>${chips('setup', Object.keys(d.setups), k => d.setups[k])}</div></div>
<div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button><button class="btn" data-a="next">Next source</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), box = i => el.querySelector(`[data-b="${i}"]`);
  function draw() {
    const x = d.sources[cur], v = verdict(d, x, conn, setup); if (v.state === 'ok') keep(x.id);
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.sources[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    el.querySelectorAll('[data-k]').forEach(b => { const on = b.dataset.v === (b.dataset.k === 'conn' ? conn : setup); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    [x.name, conn ? d.conns[conn] : 'Not chosen', v.table, v.rule === 'Waiting' ? `Reads ${x.rule}` : v.rule === 'Works' ? 'Works' : v.rule].forEach((t, i) => { box(i).querySelector('b').textContent = t; });
    const ok = v.state === 'ok', bad = v.state === 'bad', fits = conn === x.want[0];
    box(0).className = 'src'; box(1).className = !conn ? '' : ok || (fits && !bad) ? 'ok' : 'bad'; box(2).className = !conn || (fits && !setup) ? '' : ok ? 'ok' : v.got ? 'warn' : 'bad'; box(3).className = ok ? 'ok' : bad ? 'bad' : '';
    msg.className = `kq-msg ${v.state}`; msg.innerHTML = `<b>${esc(v.head)}</b><span>${esc(v.text)}</span>`;
  }
  const go = i => { cur = i; conn = setup = ''; draw(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { if (b.dataset.k === 'conn') conn = b.dataset.v; else setup = b.dataset.v; draw(); }; });
  el.querySelector('[data-a=show]').onclick = () => { [conn, setup] = d.sources[cur].want; draw(); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  el.querySelector('[data-a=next]').onclick = () => go((cur + 1) % d.sources.length);
  draw();
}

/* ---------- a policy, its scope, and its remediation task ---------- */
const VAULTS = [['Production', 'rg-apps', 'kv-orders', 0], ['Production', 'rg-finance', 'kv-payroll', 0], ['Test', 'rg-lab', 'kv-lab', 0], ['Production', 'rg-apps', 'kv-new', 1], ['Test', 'rg-lab', 'kv-new-lab', 1]];
const SCOPES = [['rg', 'Resource group rg-apps'], ['sub', 'Subscription Production'], ['mg', 'Management group with both subscriptions']];
export function policy(el, d) {
  let s;
  const reach = v => (s.scope === 'mg' ? true : s.scope === 'sub' ? v[0] === 'Production' : v[1] === 'rg-apps');
  el.innerHTML = `<div class="fig l13a"><div class="bar"><b>${esc(d.title)}</b></div><p class="tg-q">${d.q}</p><div class="fm-f"><div><div class="fm-l"><b>Your role on the scope</b></div><div class="fm-o">${[['contrib', 'Contributor'], ['owner', 'Owner']].map(([v, t]) => `<button data-k="role" data-v="${v}">${t}</button>`).join('')}</div></div><div><div class="fm-l"><b>Scope</b><small>Where the policy counts</small></div><div class="fm-o">${SCOPES.map(([v, t]) => `<button data-k="scope" data-v="${v}">${t}</button>`).join('')}</div></div><div><div class="fm-l"><b>Create a remediation task</b></div><div class="fm-o"><button data-k="fix" data-v="">Not ticked</button><button data-k="fix" data-v="1">Ticked</button></div></div></div>
<table class="l13a-v"><thead><tr><th>Key vault</th><th>Where</th><th>Sends logs</th></tr></thead><tbody>${VAULTS.map((v, i) => `<tr data-r="${i}"><td><b>${v[2]}</b><small>${v[3] ? 'Created next week' : 'Exists today'}</small></td><td>${v[0]}<small>${v[1]}</small></td><td><span></span><small></small></td></tr>`).join('')}</tbody></table>
<div class="kq-msg" role="status"></div><div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; };
  function draw() {
    el.querySelectorAll('[data-k]').forEach(b => { const on = String(s[b.dataset.k]) === b.dataset.v; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    const able = s.role === 'owner', on = VAULTS.map(v => able && reach(v) && (v[3] || !!s.fix));
    VAULTS.forEach((v, i) => { const r = el.querySelector(`[data-r="${i}"]`), tag = r.querySelector('span'); tag.className = on[i] ? 'kt-y' : 'cut'; tag.textContent = on[i] ? 'Yes' : 'No'; r.querySelector('td:last-child small').textContent = !able ? 'No policy' : !reach(v) ? 'Outside the scope' : on[i] ? (v[3] ? 'By the policy' : 'By the remediation task') : 'Older than the policy'; });
    if (!able) return say('bad', 'The policy cannot be assigned', 'The connector asks for Owner on each scope where you assign the policy. Contributor is not enough.');
    if (on.every(Boolean)) { keep('13a-policy'); return say('ok', 'All of them, now and later', 'One assignment covers both subscriptions. The remediation task repaired the old vaults, and the policy takes care of the new ones. For a management group, you create that task after the assignment, in Azure Policy.'); }
    if (!s.fix) return say('bad', 'The old vaults stay silent', 'A policy acts when a resource is created or changed. For what exists already, it needs a remediation task.');
    say('tip', 'Good, but not everywhere', 'Some vaults are outside the scope. Look at the column Where.');
  }
  const reset = () => { s = { role: 'contrib', scope: 'rg', fix: '' }; draw(); };
  el.querySelectorAll('[data-k]').forEach(b => { b.onclick = () => { s[b.dataset.k] = b.dataset.v; draw(); }; });
  el.querySelector('[data-a=reset]').onclick = reset;
  el.querySelector('[data-a=show]').onclick = () => { s = { role: 'owner', scope: 'mg', fix: '1' }; draw(); };
  reset();
}
