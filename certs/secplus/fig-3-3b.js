// "Who is responsible" of lesson 3.3b: hand each job to the person or company whose role it is.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// d: { title, cases: [{ id, t, q, cast: [[key, name, what they do]], jobs: [{ t, who, why: { key or 'any': text when wrong } }], note }], end }
export function duty(el, d) {
  const done = id => store.get().labs['duty:' + id];
  let cur = Math.max(0, d.cases.findIndex(c => !done(c.id))), a = [], marks = [];
  el.innerHTML = `<div class="fig l33b"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Cases">${d.cases.map((c, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${esc(c.t)}</span></button>`).join('')}</div><div class="dstk kq-q">${d.cases.map((c, i) => `<div data-q="${i}"><p>${c.q}</p></div>`).join('')}</div></div>
<div class="dstk l33b-p">${d.cases.map((c, i) => `<div data-p="${i}"><dl style="--n:${c.cast.length}">${c.cast.map(([, n, x]) => `<div><dt>${esc(n)}</dt><dd>${esc(x)}</dd></div>`).join('')}</dl>
<ol>${c.jobs.map((j, k) => `<li data-j="${k}"><p id="l33b-${i}-${k}">${j.t}</p><div role="radiogroup" aria-labelledby="l33b-${i}-${k}">${c.cast.map(([w, n]) => `<button class="chip" role="radio" aria-checked="false" data-who="${w}">${esc(n.split(' ')[0])}</button>`).join('')}</div></li>`).join('')}</ol></div>`).join('')}</div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div>${d.end ? `<div class="cap">${d.end}</div>` : ''}</div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${t}</span>`; };
  const idle = () => say('', 'Not checked yet', 'Choose somebody for each job. You can check in between.');
  function draw() {
    el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(d.cases[i].id)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q],[data-p]').forEach(x => { const on = +(x.dataset.q ?? x.dataset.p) === cur; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
    el.querySelectorAll(`[data-p="${cur}"] li`).forEach((li, k) => { li.className = marks[k] || ''; li.querySelectorAll('button').forEach(b => { const on = a[k] === b.dataset.who; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); });
  }
  function go(i) { cur = i; a = []; marks = []; draw(); idle(); }
  el.querySelectorAll('.kq-nav button').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('li [data-who]').forEach(b => { b.onclick = () => { a[+b.closest('li').dataset.j] = b.dataset.who; marks = []; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const c = d.cases[cur], n = c.jobs.filter((_, k) => a[k]).length, bad = c.jobs.findIndex((j, k) => a[k] && a[k] !== j.who);
    marks = c.jobs.map((j, k) => (!a[k] ? '' : a[k] === j.who ? 'ok' : 'bad'));
    if (bad < 0 && n === c.jobs.length && !done(c.id)) store.set(s => { s.labs['duty:' + c.id] = Date.now(); });
    draw();
    if (bad >= 0) return say('bad', `Look at job ${bad + 1} again`, c.jobs[bad].why[a[bad]] || c.jobs[bad].why.any);
    if (n < c.jobs.length) return say('tip', n ? 'Right so far' : 'Nothing to check yet', n ? `${c.jobs.length - n} still open.` : 'Read what each one does, then start with job 1.');
    say('ok', 'Right', c.note);
  };
  el.querySelector('[data-a=show]').onclick = () => { a = d.cases[cur].jobs.map(j => j.who); marks = []; draw(); say('tip', 'Who does what', 'Name the role behind each choice. Then check.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
