// The chooser of lesson 1.3d: eight sources, one way in for each, and what that way needs. Every wrong pair has its own reason.
import { store } from '../../js/store.js';
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LISTS = ['taxii', 'upload', 'mdti', 'file', 'manual'];
export const ROUTES = { taxii: 'TAXII connector', upload: 'Upload API', mdti: 'Defender Threat Intelligence connector', file: 'File import', manual: 'Type it in', ama: 'Custom Logs via AMA', api: 'Logs Ingestion API', ccf: 'Codeless connector' };
export const NEEDS = {
  addr: 'The API root and the collection ID of the server', app: 'An Entra app with Microsoft Sentinel Contributor on the workspace', me: 'Only your own role: Microsoft Sentinel Contributor',
  pub: 'A table, a collection rule, and an Entra app that may publish to that rule', srv: 'A table, and a collection rule that names the server', def: 'A connector definition: the address, the sign-in, and how often to ask',
};
// [route, need, short name, the situation, what to know when it is right]
export const SOURCES = [
  ['taxii', 'addr', 'Sharing group', 'A group of transport companies shares bad addresses on a <b>TAXII server</b>. New ones come every day. You got a web address and a sign-in.', 'Sentinel asks the server by itself, as often as you set. It reads TAXII 2.0 and 2.1. The indicators land in ThreatIntelIndicators.'],
  ['ama', 'srv', 'Billing program', 'The billing program writes a <b>text file</b> on a Linux server, one line for each event. Its maker will not change it.', 'The agent reads new lines in the file. Make the table first: the rule needs a place to send to.'],
  ['upload', 'app', 'Threat platform', 'You use a threat intelligence platform. It collects lists, checks them, and can <b>send</b> the result. It also has records about <b>threat actors</b>, and you want those too.', 'The upload API takes every kind of threat object, up to 100 in one request. Threat actors land in ThreatIntelObjects. This route is in preview.'],
  ['mdti', 'me', 'Microsoft\'s list', 'You want the public list of bad addresses that <b>Microsoft</b> keeps, without paying for another license.', 'The standard connector is free and needs one step. The premium one adds Microsoft\'s own findings and needs a license.'],
  ['api', 'pub', 'Your own script', 'Your team wrote a <b>script</b> that watches the dock doors. It has records in JSON, a common text layout for data, and can call a web address.', 'You define the columns, and the script sends up to 1 MB in one call. The role for the app is Monitoring Metrics Publisher.'],
  ['file', 'me', 'One spreadsheet', 'After an attack on a customer, the police send you <b>900 bad addresses</b> in a spreadsheet file. There will be no updates.', 'A CSV file holds indicators, up to 50 MB. A JSON file can hold any threat object, up to 250 MB.'],
  ['ccf', 'def', 'Online service', 'Your time clock service runs <b>online</b>. It offers a programming interface that must be asked for new records every ten minutes. You have no server to run a script on.', 'Sentinel runs the asking for you. The full name is Codeless Connector Framework.'],
  ['manual', 'me', 'One finding', 'While you look into the case of Priya, you find <b>one domain</b> that no list knows: <code>contoso-refunds.example</code>.', 'Add it in the Defender portal under Threat intelligence > Intel explorer, with a date when it ends.'],
];
export function routeWhy(route, src) {
  const list = LISTS.includes(src);
  if (list && !LISTS.includes(route)) return 'That is a way in for ordinary logs. The data would sit in a table of your own, where the rules for threat indicators do not look.';
  if (!list && LISTS.includes(route)) return 'That is a way in for threat indicators. These are ordinary records about work, not signs of an attacker.';
  return ({
    taxii: 'This connector asks a TAXII server. This source has no such server.',
    mdti: 'This connector brings only the list of Microsoft.',
    manual: src === 'taxii' || src === 'upload' ? 'New items come all the time. Nobody can keep typing them in.' : 'Good for one item. Here there are far too many.',
    file: src === 'manual' ? 'Making a file for one domain is more work than typing it in.' : 'A file is a copy of one moment. This list keeps changing.',
    upload: { taxii: 'You would have to write a program that fetches the list and sends it on. Sentinel can fetch it from this server by itself.', mdti: 'Microsoft already has a connector for its own list. Do not write a program for it.', file: 'It would work, but writing a program for a list that comes once is wasted effort.', manual: 'It would work, but you do not need a program for one domain.' }[src],
    ama: src === 'api' ? 'The agent reads text files on a server. This script can send its records itself, with their columns.' : 'The agent reads files on a server of yours. This service runs somewhere else.',
    api: src === 'ama' ? 'The program itself would have to call Microsoft. Its maker will not change it.' : 'This interface waits for data to be sent. The service does not send: it must be asked, and you have no server for a script that asks.',
    ccf: src === 'ama' ? 'A codeless connector asks online services. This is a file on your own server.' : 'A codeless connector asks a service for data. Your script is no service: it wants to send.',
  })[route];
}
export function needWhy(need, src) {
  return ({
    addr: 'Only a TAXII server has these two. They say which server and which of its lists.',
    app: src[0] === 'api' ? 'Wrong right, wrong place. To send logs, the app needs Monitoring Metrics Publisher on the collection rule.' : 'Such an app is for a program that sends threat objects. Nothing like that takes part here.',
    me: 'You need that role too, but it is not enough. Something must still say where the data comes from.',
    pub: src[0] === 'upload' ? 'That is the set-up for ordinary logs. Threat objects go into tables that already exist.' : 'No program of yours sends anything here, so there is no app to give a role.',
    srv: src[0] === 'api' ? 'No agent is involved. The script sends the records itself, so it needs an identity of its own.' : 'There is no server of yours to name here.',
    def: 'Such a definition is for an online service that Sentinel asks again and again.',
  })[need];
}

// d: { title }
export function intake(el, d) {
  const key = i => 'intake:13d-' + SOURCES[i][0], done = i => store.get().labs[key(i)];
  let cur = Math.max(0, SOURCES.findIndex((_, i) => !done(i))), r, n, marks;
  const opts = (o, k) => Object.entries(o).map(([v, t]) => `<button role="radio" data-${k}="${v}">${esc(t)}</button>`).join('');
  el.innerHTML = `<div class="fig l13d"><div class="bar"><b>${esc(d.title)}</b></div>
<div class="kq-task"><div class="kq-nav" role="tablist" aria-label="Sources">${SOURCES.map((s, i) => `<button role="tab" data-i="${i}">${i + 1}<span>${s[2]}</span></button>`).join('')}</div><div class="dstk kq-q">${SOURCES.map((s, i) => `<div data-q="${i}"><p>${s[3]}</p></div>`).join('')}</div></div>
<div class="l13d-g"><h4 id="l13d-r">1. Which way in?</h4><div role="radiogroup" aria-labelledby="l13d-r">${opts(ROUTES, 'r')}</div><h4 id="l13d-n">2. What must be ready first?</h4><div class="w" role="radiogroup" aria-labelledby="l13d-n">${opts(NEEDS, 'n')}</div></div>
<div class="kq-bar"><button class="btn pri" data-a="check">Check</button><button class="btn" data-a="show">Show answer</button><button class="btn" data-a="reset">Start over</button></div><div class="kq-msg" role="status"></div></div>`;
  const msg = el.querySelector('.kq-msg'), say = (k, h, t) => { msg.className = `kq-msg ${k}`; msg.innerHTML = `<b>${esc(h)}</b><span>${esc(t)}</span>`; };
  function draw() {
    el.querySelectorAll('[data-i]').forEach((b, i) => { b.classList.toggle('on', i === cur); b.classList.toggle('done', !!done(i)); b.setAttribute('aria-selected', i === cur); });
    el.querySelectorAll('[data-q]').forEach((q, i) => { q.classList.toggle('on', i === cur); q.setAttribute('aria-hidden', i !== cur); });
    for (const [a, v, w] of [['r', r, SOURCES[cur][0]], ['n', n, SOURCES[cur][1]]]) el.querySelectorAll(`[data-${a}]`).forEach(b => { const on = b.dataset[a] === v; b.className = on ? `on${marks ? (v === w ? ' ok' : ' bad') : ''}` : ''; b.setAttribute('aria-checked', on); });
  }
  const idle = () => say('', `Source ${cur + 1} of ${SOURCES.length}`, 'Choose one answer in each part, then check.');
  const go = i => { cur = i; r = n = null; marks = false; draw(); idle(); };
  el.querySelectorAll('[data-i]').forEach((b, i) => { b.onclick = () => go(i); });
  el.querySelectorAll('[data-r]').forEach(b => { b.onclick = () => { r = b.dataset.r; marks = false; draw(); idle(); }; });
  el.querySelectorAll('[data-n]').forEach(b => { b.onclick = () => { n = b.dataset.n; marks = false; draw(); idle(); }; });
  el.querySelector('[data-a=check]').onclick = () => {
    const s = SOURCES[cur]; if (!r || !n) return say('tip', 'One answer is missing', 'Choose a way in, and what it needs.');
    marks = true;
    if (r === s[0] && n === s[1] && !done(cur)) store.set(x => { x.labs[key(cur)] = Date.now(); });
    draw();
    if (r !== s[0]) return say('bad', 'Another way in fits better', routeWhy(r, s[0]));
    if (n !== s[1]) return say('bad', 'The way in is right. The preparation is not', needWhy(n, s));
    say('ok', SOURCES.every((_, i) => done(i)) ? 'Right. All eight sources are connected' : 'Right', s[4]);
  };
  el.querySelector('[data-a=show]').onclick = () => { [r, n] = SOURCES[cur]; marks = false; draw(); say('tip', 'One way to do it', 'Read both answers, then check them.'); };
  el.querySelector('[data-a=reset]').onclick = () => go(cur);
  go(cur);
}
