// Lesson 1.1d: device groups. Order the groups, set level and access, and see where every device ends up.
import { esc, head, say, foot, save } from './fig-1-1.js';
export const LEVEL = { full: 'Full', core: 'Semi, core folders', temp: 'Semi, non-temp folders', all: 'Semi, all folders', none: 'No automated response' };

// The first group whose rule fits gets the device. groups are in rank order, and the last one is the default group.
export const placed = (device, groups) => groups.find(g => g.k === 'rest' || g.match(device));
// d: { title, devices: [{ n, tag, os }], groups: [{ k, n, rule, match, level, who }], teams: { key: name }, goals: [{ t, ok: (find) => '' or the reason it is not met }], show: (groups) => groups, done, end }
export function ranker(el, d) {
  let g;
  el.innerHTML = `${head('l11d', d.title)}<h4>What the company wants</h4><ol class="l11d-w">${d.goals.map((x, i) => `<li data-w-i="${i}"><i></i><span>${x.t}</span></li>`).join('')}</ol>
<h4>Device groups, highest rank first</h4><div class="l11d-g"></div><h4>Where each device ends up</h4><div class="l11d-d"></div>${foot(d.end)}`;
  const find = name => placed(d.devices.find(x => x.n === name), g), opt = (o, v) => Object.entries(o).map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const state = () => d.goals.map(x => x.ok(find, d.devices.map(v => [v, placed(v, g)])));
  function draw(focus, show) {
    el.querySelector('.l11d-g').innerHTML = g.map((x, i) => { const rest = x.k === 'rest'; return `<div style="--c:var(${x.c})"><b class="l11d-rk">${rest ? 'Last' : i + 1}</b><div class="nm"><b>${esc(x.n)}</b><span>${x.rule}</span></div><div class="mv">${rest ? '' : `<button type="button" class="btn sm" data-m="${i}" data-by="-1" ${i ? '' : 'disabled'} aria-label="Move ${esc(x.n)} up">Up</button><button type="button" class="btn sm" data-m="${i}" data-by="1" ${i < g.length - 2 ? '' : 'disabled'} aria-label="Move ${esc(x.n)} down">Down</button>`}</div>
<label>Automation level<select data-s="level" data-i="${i}">${opt(LEVEL, x.level)}</select></label><label>User access<select data-s="who" data-i="${i}">${opt(d.teams, x.who)}</select></label></div>`; }).join('');
    el.querySelector('.l11d-d').innerHTML = `<table class="ct"><thead><tr><th>Device</th><th>Tag, system</th><th>Group</th><th>Level</th><th>Who can open it</th></tr></thead><tbody>${d.devices.map(v => { const x = placed(v, g), also = g.filter(y => y !== x && y.k !== 'rest' && y.match(v)); return `<tr><th scope="row">${esc(v.n)}</th><td data-l="Tag, system">${v.tag ? `${esc(v.tag)}, ` : ''}${esc(v.os)}</td><td data-l="Group"><span class="l11d-t" style="--c:var(${x.c})">${esc(x.n)}</span>${also.length ? `<small>also fits ${also.map(y => esc(y.n)).join(', ')}</small>` : ''}</td><td data-l="Level">${LEVEL[x.level]}</td><td data-l="Who can open it">${x.who === 'none' ? '<b class="l11d-x">Everyone</b>' : esc(d.teams[x.who])}</td></tr>`; }).join('')}</tbody></table>`;
    const st = state(); el.querySelectorAll('.l11d-w li').forEach((li, i) => { li.className = st[i] ? 'no' : 'ok'; li.querySelector('i').setAttribute('aria-label', st[i] ? 'Not met' : 'Met'); li.querySelector('i').setAttribute('role', 'img'); });
    el.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { const i = +b.dataset.m, by = +b.dataset.by; [g[i], g[i + by]] = [g[i + by], g[i]]; draw([i + by, by]); }; });
    el.querySelectorAll('select').forEach(x => { x.onchange = () => { const { s, i } = x.dataset; g[i][s] = x.value; draw(); el.querySelector(`select[data-s="${s}"][data-i="${i}"]`).focus({ preventScroll: true }); }; });
    if (focus) (el.querySelector(`[data-m="${focus[0]}"][data-by="${focus[1]}"]:not(:disabled)`) || el.querySelector(`[data-m="${focus[0]}"]:not(:disabled)`))?.focus({ preventScroll: true });
    if (!show) idle();
  }
  const idle = () => { const n = state().filter(x => !x).length; say(el, '', `${n} of ${d.goals.length} wishes met`, 'Move the groups, and change levels and access. Check tells you why something is not met yet.'); };
  const start = () => { g = d.groups.map(x => ({ ...x })); draw(); };
  el.querySelector('[data-a=check]').onclick = () => { const st = state(), i = st.findIndex(x => x); if (i < 0) { save('fig:11d-rank'); say(el, 'ok', 'Every wish is met', d.done); } else say(el, 'bad', `Wish ${i + 1} is not met`, st[i]); };
  el.querySelector('[data-a=show]').onclick = () => { g = d.show(d.groups.map(x => ({ ...x }))); draw(null, true); say(el, 'tip', 'One way to do it', 'The most specific groups are at the top. Follow a few devices through the list.'); };
  el.querySelector('[data-a=reset]').onclick = start;
  start();
}
