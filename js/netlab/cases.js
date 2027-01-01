// Questions about ready-made captures, for any course. The reader works in the packet analyzer, and proves an answer with a
// packet or picks one of four. A course's practice page passes it one lab (certs/secplus/captures.js):
// { id: prefix for finished questions, title, lead, end: HTML below, cases, each a lab in the row at the top: [{ id, t: short name that gives nothing away, from: where it
//   was recorded, make(): frames from record.js, quick: filters to offer, steps: [question], as many in every case }] }
// A question is { q, filter: what "Show answer" filters for, and either
//   want(packet): true for every packet that proves it, no(packet): why not this one, or nothing, hint, note: text when right, or
//   o: [[answer, right, why]] }. Ids are saved, so never rename one. Everything but the answers and names is HTML.
import { mountAnalyzer } from './analyzer.js';
import { store } from '../store.js';
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const casesPage = lab => v => {
  const key = (c, i) => `${lab.id}:${c.id}:${i + 1}`, has = k => !!store.get().labs[k], solved = c => c.steps.every((_, i) => has(key(c, i)));
  // The texts and answers of every lab lie on top of each other (.dstk), so each box is as high as its longest text from the start,
  // and nothing moves when the reader goes to another lab or question.
  const every = f => lab.cases.map((c, i) => c.steps.map((s, j) => f(s, `${i}-${j}`)).join('')).join('');
  v.innerHTML = `<div class="wrap nl"><div class="nl-pg cs-pg"><div class="nl-top"><h1>${esc(lab.title)}</h1><p>${lab.lead}</p></div>
<div class="cs-labs" role="tablist" aria-label="Labs">${lab.cases.map((c, i) => `<button role="tab" data-i="${i}" aria-label="Lab ${i + 1}, ${esc(c.t)}"><b><span>Lab </span>${i + 1}</b><span>${esc(c.t)}</span></button>`).join('')}</div>
<div class="cs-two"><div class="fig cs"><div class="bar"><div class="dstk">${lab.cases.map((c, i) => `<div data-c="${i}"><b>Lab ${i + 1}: ${esc(c.t)}</b><span>${esc(c.from)}</span></div>`).join('')}</div></div>
<div class="kq-task"><div class="cs-st" role="group" aria-label="Questions">${lab.cases[0].steps.map((_, j) => `<button data-s="${j}">Question ${j + 1}</button>`).join('')}</div><div class="dstk kq-q">${every((s, at) => `<div data-q="${at}"><p>${s.q}</p></div>`)}</div></div>
<div class="dstk cs-o"><div class="cs-pk" data-o="pk"><p><b></b><span></span></p><button class="btn pri" data-a="check">Check this packet</button></div>${every((s, at) => (s.o ? `<div class="tc-o" data-o="${at}">${s.o.map(([t], j) => `<button data-k="${j}" aria-pressed="false">${esc(t)}</button>`).join('')}</div>` : ''))}</div>
<div class="kq-bar"><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="next" disabled>Next question</button></div><div class="kq-msg" role="status"></div></div><div class="cs-pa"></div></div></div>${lab.end || ''}</div>`;
  const $ = s => v.querySelector(s), msg = $('.cs>.kq-msg'), all = f => [...v.querySelectorAll(f)];
  const turn = (f, k, now) => all(f).forEach(x => { const on = x.dataset[k] === now; x.classList.toggle('on', on); x.setAttribute('aria-hidden', !on); });
  let c, k = 0, pa, pick = null;
  const say = (cls, h, t) => { msg.className = `kq-msg ${cls}`; msg.innerHTML = `<b>${h}</b><span>${t}</span>`; msg.scrollTop = 0; };
  const chosen = () => { $('.cs-pk b').textContent = pick ? `Packet ${pick.no} is chosen` : 'No packet chosen'; $('.cs-pk span').textContent = pick ? 'Open its layers to be sure.' : 'Tap a packet in the list.'; $('[data-a=check]').disabled = !pick; };
  const idle = () => { chosen(); if (c.steps[k].o) say('', 'Your answer', 'Look at the packets first, then choose.'); else say('', 'Your answer', 'Choose a packet, then check it. A filter makes the list shorter.'); };
  function marks() {
    all('.cs-labs button').forEach((b, i) => { const on = lab.cases[i] === c; b.classList.toggle('on', on); b.classList.toggle('done', solved(lab.cases[i])); b.setAttribute('aria-selected', on); });
    all('.cs-st button').forEach((b, i) => { b.classList.toggle('on', i === k); b.classList.toggle('done', has(key(c, i))); b.setAttribute('aria-pressed', i === k); });
    const last = k === c.steps.length - 1, n = $('[data-a=next]'); n.disabled = !has(key(c, k)) || (last && c === lab.cases.at(-1)); n.textContent = last ? 'Next lab' : 'Next question';
  }
  function step(i) {
    k = i; const at = `${lab.cases.indexOf(c)}-${k}`; turn('[data-q]', 'q', at); turn('[data-o]', 'o', c.steps[k].o ? at : 'pk');
    all('.cs-o [data-k]').forEach(b => { b.classList.remove('on', 'ok', 'bad'); b.setAttribute('aria-pressed', false); });
    marks(); pa.filter(''); idle();
  }
  function open(i, at) {
    c = lab.cases[i]; pick = null; turn('[data-c]', 'c', String(i));
    pa = mountAnalyzer($('.cs-pa'), { title: c.t, file: `${c.id}.pcap`, epoch: Date.UTC(2026, 11, 1, 14), quick: c.quick, still: true, onPick: p => { pick = p; if (!c.steps[k].o) idle(); } }); pa.set(c.make());
    const first = c.steps.findIndex((_, j) => !has(key(c, j))); step(at ?? Math.max(0, first));
  }
  const win = text => { const id = key(c, k); if (!has(id)) store.set(s => { s.labs[id] = Date.now(); }); marks(); say('ok', 'Right', text); };
  $('.cs-labs').addEventListener('click', e => { const b = e.target.closest('button'); if (b && lab.cases[b.dataset.i] !== c) open(+b.dataset.i); });
  $('.cs').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const s = c.steps[k], d = b.dataset;
    if (d.s) step(+d.s);
    else if (d.k) { const [, ok, why] = s.o[d.k]; all('.cs-o>.on button').forEach(x => { const on = x === b; x.classList.toggle('on', on); x.classList.toggle('ok', on && ok); x.classList.toggle('bad', on && !ok); x.setAttribute('aria-pressed', on); }); ok ? win(why) : say('bad', 'Not quite', why); }
    else if (d.a === 'check') { if (s.want(pick)) win(s.note); else say('bad', `Packet ${pick.no} does not prove it`, s.no?.(pick) || s.hint); }
    else if (d.a === 'show') { pa.filter(s.filter); if (s.o) say('tip', 'These packets show it', `The right answer: <b>${esc(s.o.find(x => x[1])[0])}</b>. Choose it to read why.`); else { pa.choose(pa.packets.find(s.want).no); say('tip', `Packet ${pick.no} proves it`, `This filter finds it: <code>${esc(s.filter)}</code>. Check it to read why.`); } }
    else if (d.a === 'next') { if (k < c.steps.length - 1) step(k + 1); else open(lab.cases.indexOf(c) + 1); }
  });
  open(Math.max(0, lab.cases.findIndex(x => !solved(x))));
};
