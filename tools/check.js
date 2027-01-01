#!/usr/bin/env node
/*
 * tools/check.js — static checks for the rules in CLAUDE.md.
 *
 *   node tools/check.js          report every violation, exit 1 if any
 *   node tools/check.js --fix    also regenerate api/_topics.js
 *
 * No dependencies and no browser, so it runs in CI. Rendering problems are
 * shot.js's and snap.js's job; this catches what can be read from the files.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');
const { pathToFileURL } = require('url');

const ROOT = path.resolve(__dirname, '..');
const FIX = process.argv.includes('--fix');
const read = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const exists = p => fs.existsSync(path.join(ROOT, p));
const load = p => import(pathToFileURL(path.join(ROOT, p)).href);
const walk = d => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? walk(`${d}/${e.name}`) : [`${d}/${e.name}`]));

const problems = [];
const report = (file, rule, msg) => problems.push({ file, rule, msg });
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

const strip = h => String(h || '').replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();

/* Unclosed or crossed tags in an HTML string. */
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr', 'path', 'rect', 'circle', 'line', 'ellipse', 'polygon', 'polyline']);
function unbalanced(html) {
  const stack = [];
  const src = html.replace(/<!--[\s\S]*?-->|<!DOCTYPE[^>]*>/gi, m => ' '.repeat(m.length)).replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (m, a, t, b, c) => a + ' '.repeat(b.length) + c);
  for (const m of src.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>/g)) {
    const tag = m[2].toLowerCase();
    if (m[4] || VOID.has(tag)) continue;
    if (!m[1]) { stack.push({ tag, at: m.index }); continue; }
    const top = stack.pop();
    if (!top || top.tag !== tag) return `</${tag}> closes ${top ? `<${top.tag}>` : 'nothing'} (line ${lineOf(html, m.index)})`;
  }
  return stack.length ? `<${stack.pop().tag}> is never closed` : null;
}

/* The teaching figures (js/teach.js): every one that is needed is there and complete, and texts are short.
   prose also limits the text around the figures. where says which part of the file, when it holds several. */
function teaching(file, sections, data, { prose = true, where = '' } = {}) {
  const used = [...sections.map(s => s.html).join('').matchAll(/data-w="(ask|worked)" data-d="([^"]+)"/g)].map(m => [m[1], m[2], data[m[2]]]), n = w => used.filter(u => u[0] === w).length;
  const { start, recall } = data;
  if (!start?.problem || !start.idea || !(start.know?.length > 2)) report(file, 'teaching', `${where}start needs a problem, an idea, and three or more things to know`);
  if (!recall?.id || !(recall.items?.length > 3)) report(file, 'teaching', `${where}recall needs an id and four or more items`);
  if (n('ask') < 3 || n('worked') < 1) report(file, 'teaching', `${where}has ${n('ask')} ask and ${n('worked')} worked figures; it needs 3 and 1`);
  // Short pieces, not paragraphs: one point in a block of text, and a list, table or figure for the rest.
  const words = h => h.replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length, long = (what, h, max) => { if (words(h) > max) report(file, 'prose', `${what} has ${words(h)} words, at most ${max}: "${h.replace(/<[^>]+>/g, '').slice(0, 50)}..."`); };
  const text = (what, v, max) => (Array.isArray(v) ? v : [v]).forEach(x => long(what, x, max));
  if (prose) for (const s of sections) {
    for (const m of s.html.matchAll(/<p(?: [^>]*)?>([\s\S]*?)<\/p>/g)) long(`a paragraph in "${s.id}"`, m[1], 28);
    for (const m of s.html.matchAll(/<li>([\s\S]*?)<\/li>/g)) long(`a bullet in "${s.id}"`, m[1], 28);
    for (const m of s.html.matchAll(/<div class="callout[^>]*>([\s\S]*?)<\/div>/g)) if (!/<ul|<ol/.test(m[1])) long(`a callout in "${s.id}"`, m[1], 34);
    for (const m of s.html.matchAll(/<div class="cap">([\s\S]*?)<\/div>/g)) long(`a caption in "${s.id}"`, m[1], 34);
    if (/<\/p>\s*<p[ >]/.test(s.html)) report(file, 'prose', `two paragraphs in a row in "${s.id}"`);
  }
  if (start) { long('start.problem', start.problem || '', 38); long('start.idea', start.idea || '', 32); (start.points || []).forEach(x => long('a point in start', x, 18)); }
  (recall?.items || []).forEach(x => text('a recall answer', x[1], 28));
  for (const [w, key, d] of used) {
    if (w === 'ask' && d) { long(`the question in "${key}"`, d.q, 40); d.o.forEach(o => long(`a reason in "${key}"`, o[2], 30)); }
    if (w === 'worked' && d) { long(`the question in "${key}"`, d.q, 34); d.rows.flat().forEach(x => text(`a cell in "${key}"`, x, 24)); }
    if (w === 'ask' && d && (d.o.filter(o => o[1]).length !== 1 || d.o.some(o => !o[2]))) report(file, 'teaching', `ask "${key}" needs one right answer and a reason for every answer`);
    if (w === 'worked' && d && (!d.end || d.rows.length < 3 || d.rows.some(r => r.length !== 3))) report(file, 'teaching', `worked "${key}" needs three or more rows of see, think, do, and an end`);
  }
}

/* Portal labs (js/labs.js): the parts exist, no task is done at the start, and the steps of "Show me how" name things that are there. */
function portalLabs(file, labs, cert) {
  const seen = new Set();
  for (const lab of labs) {
    const no = msg => report(file, 'lab', `${lab.id}: ${msg}`), pages = lab.nav.flatMap(g => g[1].map(p => p[0]));
    if (seen.has(lab.id)) no('id is used twice'); seen.add(lab.id);
    for (const p of [lab.start, ...pages]) if (!lab.pages[p]) no(`page "${p}" is missing`);
    for (const [id, p] of Object.entries(lab.pages)) {
      for (const a of [...p.acts || [], ...p.row?.acts || []]) if (a.blade ? !lab.blades[a.blade] : !a.do) no(`"${a.l}" on page "${id}" does nothing`);
      if (p.form && !lab.blades[p.form]?.bind) no(`page "${id}" needs a form with bind`);
      if (p.list && !Array.isArray(lab.state[p.list.from])) no(`list "${p.list.from}" is not in the state`);
    }
    for (const k of lab.keep || []) if (!k.test(structuredClone(lab.state))) no(`"${k.t}" is already broken at the start`);
    for (const [i, t] of lab.tasks.entries()) {
      if (!t.why || !t.hint || !t.how?.length || !cert.objectives.some(o => o.id === t.obj)) no(`task ${i + 1} needs why, hint, how, and a lesson`);
      if (t.test(structuredClone(lab.state))) no(`task ${i + 1} is done before the reader starts`);
      const fields = Object.values(lab.blades || {}).flatMap(b => b.steps.flatMap(s => s.f));
      for (const [op, a] of t.how || []) if (op === 'go' ? !pages.includes(a) : op === 'set' ? !fields.some(f => f.k === a) : !['row', 'act', 'save'].includes(op)) no(`task ${i + 1}: step ${op} "${a}" leads nowhere`);
    }
  }
}

(async () => {
  /* ── 1. Every module parses, and every relative import and asset exists ── */
  const scripts = [...walk('js'), ...walk('certs'), ...walk('api'), ...walk('pages')].filter(f => f.endsWith('.js'));
  for (const f of scripts) {
    const src = read(f);
    const r = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: src, encoding: 'utf8' });
    if (r.status !== 0) report(f, 'syntax', (r.stderr.match(/SyntaxError.*/) || ['does not parse'])[0]);
    for (const m of src.matchAll(/(?:from\s+|import\s+|import\()'(\.[^']+)'/g)) {
      const target = path.posix.join(path.posix.dirname(f), m[1]);
      if (!exists(target)) report(f, 'import', `imports ${m[1]}, but ${target} does not exist`);
    }
  }
  const html = [...fs.readdirSync(ROOT).filter(f => f.endsWith('.html')), ...walk('pages').filter(f => f.endsWith('.html'))];
  for (const f of html) {
    const src = read(f);
    for (const m of src.matchAll(/(?:href|src)="(?!https?:|data:|#|mailto:)([^"#]+)(?:#[^"]*)?"/g)) {
      const target = path.posix.join(path.posix.dirname(f), m[1]);
      if (!exists(target)) report(f, 'link', `${m[1]} does not exist (line ${lineOf(src, m.index)})`);
    }
    const bad = unbalanced(src);
    if (bad) report(f, 'balance', bad);
  }

  /* ── 2. Lessons match the catalog, and their data holds together ── */
  const widgets = new Set(['js/widgets.js', 'js/components.js', 'js/components2.js', 'js/subnet.js'].flatMap(f => {
    const src = read(f);
    return [
      ...[...src.matchAll(/export const (?:WIDGETS|COMPONENTS2?|SUBNET) = \{([^;]*)\};/g)].flatMap(m => [...m[1].matchAll(/(?:^|,)\s*'?([\w-]+)'?/g)].map(x => x[1])),
      ...[...src.matchAll(/COMPONENTS2\.(\w+) = /g)].map(m => m[1]),
      ...[...src.matchAll(/Object\.assign\(COMPONENTS2, \{([^}]*)\}/g)].flatMap(m => m[1].split(',').map(x => x.trim())),
    ];
  }));
  const { SCENARIOS } = await load('js/net/model.js');
  const { CERTS } = await load('certs/index.js');
  const routesOf = c => new Set(['home', 'overview', ...c.domains.map(d => `dom-${d.n}`), ...c.objectives.map(o => `obj-${o.id}`), ...c.practice.map(p => p.id)]);
  const pageRoutes = routesOf(CERTS[0]);
  const linksResolve = (file, text, pageRoutes = routesOf(CERTS[0])) => {
    for (const m of text.matchAll(/href=\\?"#([\w-]+)\\?"/g)) if (!pageRoutes.has(m[1])) report(file, 'route', `link to #${m[1]}, which is not a page`);
  };
  const question = (file, name, q) => {
    const a = [].concat(q.a);
    if (!q.q || !q.why) report(file, 'quiz', `${name} needs a question and a "why"`);
    if (!a.length || a.some(k => !Number.isInteger(k) || k < 0 || k >= q.o.length)) report(file, 'quiz', `${name}: answer ${JSON.stringify(q.a)} is not one of its ${q.o.length} options`);
    if (new Set(q.o).size !== q.o.length) report(file, 'quiz', `${name} repeats an option`);
  };

  const LESSONS = {}, QUESTIONS = {};
  for (const cert of CERTS) {
    // Everything but Network+ carries its course in the topic name, as js/tutor.js asks for it.
    const dir = `certs/${cert.key}`, P = cert === CERTS[0] ? '' : `${cert.key}/`;
    if (!exists(cert.page)) report('certs/index.js', 'course', `${cert.key} has no page ${cert.page}`);
    else if (!read(cert.page).includes(`<meta name="course" content="${cert.key}">`)) report(cert.page, 'course', `needs <meta name="course" content="${cert.key}">`);
    for (const o of cert.objectives) {
      const file = `${dir}/obj-${o.id}.js`;
      if (!cert.lessons[o.id]) { if (!cert.status) report('certs/index.js', 'lesson', `objective ${o.id} has no lesson`); continue; }
      const L = (await cert.lessons[o.id]()).default;
      if (L.id !== o.id) report(file, 'lesson', `id is "${L.id}", expected "${o.id}"`);
      const covered = new Set(L.sections.flatMap(s => s.covers));
      o.bullets.forEach((b, i) => { if (!covered.has(i)) report(file, 'coverage', `no section covers "${b}"`); });
      for (const c of covered) if (!o.bullets[c]) report(file, 'coverage', `covers bullet ${c}, which the catalog does not have`);
      for (const s of L.sections) {
        const bad = unbalanced(s.html);
        if (bad) report(file, 'balance', `section "${s.id}": ${bad}`);
        for (const m of s.html.matchAll(/<div[^>]*data-w="([^"]+)"[^>]*>/g)) {
          const key = (m[0].match(/data-d="([^"]+)"/) || [])[1], scen = (m[0].match(/data-s="([^"]+)"/) || [])[1];
          if (!widgets.has(m[1]) && !L.widgets?.[m[1]]) report(file, 'widget', `section "${s.id}" uses unknown widget "${m[1]}"`);
          if (key && !(L.data && key in L.data)) report(file, 'widget', `${m[1]} in "${s.id}" wants data "${key}", which is missing`);
          if (scen && !SCENARIOS.some(x => x.id === scen)) report(file, 'widget', `labscen in "${s.id}" wants scenario "${scen}", which is missing`);
        }
      }
      if (cert.teach || L.data?.start) {
        teaching(file, L.sections, L.data);
      }
      linksResolve(file, read(file), routesOf(cert));
      L.quiz.forEach((q, i) => question(file, `quiz question ${i + 1}`, q));

      LESSONS[`${P}obj-${o.id}`] = [
        `${P ? `${cert.code} o` : 'O'}bjective ${o.id.replace('-', '.')}: ${o.title}. ${o.verb}`,
        `Official bullets: ${o.bullets.join('; ')}`,
        `Lesson sections: ${L.sections.map(s => `${s.title}: ${strip(s.html).slice(0, 200)}`).join(' | ')}`,
        `Common exam traps: ${L.traps.map(strip).join(' | ')}`,
      ].join('\n').slice(0, 5000);
      L.quiz.forEach((q, i) => { QUESTIONS[`${P}${o.id}#${i}`] = `Question: ${q.q}\nOptions: ${q.o.join(' | ')}\nCorrect answer: ${[].concat(q.a).map(k => q.o[k]).join(', ')}\nExplanation shown: ${q.why}`; });
    }
    for (const id of Object.keys(cert.lessons)) if (!cert.objectives.some(o => o.id === id)) report('certs/index.js', 'lesson', `lesson ${id} is not in the catalog`);
    // A domain page has a line for every objective, and its story names only objectives of that domain.
    const pages = await cert.domainPages();
    for (const d of cert.domains) {
      const D = pages[d.n], file = `${dir}/domains.js`, say = m => report(file, 'domain', `domain ${d.n} ${m}`);
      const keys = [...new Set(cert.objectives.filter(o => o.d === d.n).map(o => cert.groups ? o.id.match(/^\d+-\d+/)[0] : o.id))];
      if (!D?.lead || !D.story?.[1]?.length || !(D.mix?.length > 2) || !D.links?.length) { say('needs a lead, a story, three or more pairs in mix, and links'); continue; }
      for (const k of keys) if (!D.parts[k]) say(`has no line for ${k}`);
      for (const k of [...Object.keys(D.parts), ...D.story[1].map(s => s[0])]) if (!keys.includes(k)) say(`names ${k}, which is not in it`);
      for (const [n] of D.links) if (n === d.n || !cert.domains.some(x => x.n === n)) say(`links to domain ${n}`);
    }
    if (cert.exercises) {
      const E = (await cert.exercises()).flatMap(g => (g.labs.length > 10 && report(`${dir}/exercises.js`, 'labs', `"${g.t}" has more than ten labs`), g.labs)), listed = E.map(l => `${l[0]}/${l[1]}`), real = [], w = cert.key === 'sc200' ? 'kql' : 'pwsh';
      for (const id of Object.keys(cert.lessons)) { const L = (await cert.lessons[id]()).default; for (const [k, x] of Object.entries(L.data)) if (x?.tasks?.[0]?.a && L.sections.some(s => s.html.includes(`data-w="${w}" data-d="${k}"`))) real.push(`${id}/${k}`); }
      for (const k of real) if (!listed.includes(k)) report(`${dir}/exercises.js`, 'labs', `${k} is not in the list of the console`);
      for (const [i, k] of listed.entries()) if (!real.includes(k) || listed.indexOf(k) !== i) report(`${dir}/exercises.js`, 'labs', `${k} is no exercise, or is listed twice`);
    }
    // The incident desk: whatever names an incident gets, the answers of "Show answer" solve every task in order, and nothing is solved before.
    if (cert.incident) {
      const { incident, settle } = await cert.incident(), { run, show } = await load('js/kql/engine.js'), file = `${dir}/incident.js`;
      for (let seed = 1; seed <= 12; seed++) {
        const I = incident(seed), s = I.start(), say = m => report(file, 'incident', `seed ${seed}: ${m}`); settle(I, s);
        for (const t of I.steps.flatMap(x => x.tasks)) {
          if (s.done[t.id]) say(`"${t.t}" is solved before the reader does anything`);
          if (t.find) {
            const r = run(t.a, I.db), cells = new Set(r.rows.flatMap(x => x.map((v, i) => show(v, r.cols[i].t).toLowerCase())));
            s.found[t.id] = t.find.flatMap((f, i) => (f.some(x => cells.has(x.toLowerCase())) ? [i] : []));
          } else for (const [op, a, b] of t.how) {
            if (op === 'act') { const x = I.entities.find(e => e.id === a)?.acts.find(x => x.l === b), m = x && !x.off?.(s) ? x.do(s).no : 'there is no such button'; if (m) say(`"${t.t}", ${a}, ${b}: ${m}`); }
            else { const next = { ...s.inc[a], ...b }, m = I.queue.find(q => q.id === a).check(next, s, s.inc[a]); if (m) say(`"${t.t}": ${m}`); s.inc[a] = next; }
          }
          settle(I, s); if (!s.done[t.id]) say(`the answer of "${t.t}" does not solve it`);
        }
        if (I.risks.some(x => x.open(s))) say('the attacker can still do something at the end');
      }
    }
    if (cert.labs) portalLabs(`${dir}/labs.js`, await cert.labs(), cert);
    for (const [id, , , , link] of cert.plan ? [...Object.values(cert.plan.after).flat(), ...cert.plan.practice, ...cert.plan.finish] : []) if (!routesOf(cert).has(link.slice(1))) report(`${dir}/catalog.js`, 'plan', `task ${id} links to ${link}, which is not a page`);
    const bank = cert.bank ? await cert.bank() : {};
    for (const [id, qs] of Object.entries(bank)) {
      if (!cert.objectives.some(o => o.id === id)) report(`${dir}/bank.js`, 'quiz', `"${id}" is not an objective`);
      qs.forEach((q, i) => question(`${dir}/bank.js`, `${id} question ${i + 1}`, q));
    }
    // Case studies and yes or no sets. A result is saved under the lesson, the id and the position.
    if (cert.cases) {
      const { CASES, SETS } = await cert.cases(), file = `${dir}/cases.js`, known = id => cert.objectives.some(o => o.id === id);
      const M = cert.exam.modes, sizes = { cases: CASES[0].qs.length, sets: SETS[0].items.length };
      for (const c of CASES) {
        if (c.qs.length !== sizes.cases) report(file, 'exam', `case "${c.id}" has ${c.qs.length} questions, the others have ${sizes.cases}`);
        c.qs.forEach((q, i) => { question(file, `case "${c.id}" question ${i + 1}`, q); if (!known(q.obj)) report(file, 'exam', `case "${c.id}": "${q.obj}" is not an objective`); });
        for (const [t, h] of c.tabs) { const b = unbalanced(h); if (b) report(file, 'balance', `case "${c.id}", ${t}: ${b}`); }
      }
      for (const s of SETS) if (!known(s.obj) || !s.stem || !s.goal || s.items.length !== sizes.sets || s.items.some(x => !x.s || !x.why || typeof x.ok !== 'boolean')) report(file, 'exam', `set "${s.id}" is not complete`);
      for (const l of [CASES, SETS]) if (new Set(l.map(x => x.id)).size !== l.length) report(file, 'exam', 'two cases or two sets share an id');
      for (const [k, m] of Object.entries(M)) if (m.of !== m.mcq + (m.pbq || 0) + (m.cases || 0) * sizes.cases + (m.sets || 0) * sizes.sets) report(`${dir}/catalog.js`, 'exam', `exam mode "${k}" says ${m.of} questions, but its parts add up to another number`);
    }
    // Every command the practice console knows has an explanation (js/cmdtips.js), and only one.
    if (cert.commands && cert.key !== 'netplus') {
      const list = (await cert.commands()).COMMANDS.flatMap(([, l]) => l), names = list.map(c => c[0].toLowerCase()), file = `${dir}/commands.js`, needs = [];
      if (cert.key === 'sc200') {
        const { run, WORDS } = await load('js/kql/engine.js'), { DB } = await load('certs/sc200/data.js'), tables = Object.keys(DB.tables);
        needs.push(...WORDS.ops, ...[...WORDS.fns].map(f => `${f}()`), ...tables);
        // An example runs and finds something. One that starts with a pipe has to fit one of the tables.
        const rows = q => { try { return run(q, DB).rows.length; } catch (e) { return e; } };
        for (const [n, , q] of list) if (q && !WORDS.later.includes(n.replace('()', '')) && !(q[0] === '|' ? tables.map(t => `${t}\n${q}`) : [q]).some(x => rows(x) > 0)) report(file, 'command', `the example of ${n} finds nothing in the practice data`);
        for (const [goal, , q] of (await load('certs/sc200/jobs.js')).JOBS) { const r = rows(q); if (!(r > 0)) report('certs/sc200/jobs.js', 'command', `"${goal}": ${r.message || 'the query finds nothing'}`); }
        // The editor underlines what Microsoft's engine calls a mistake, so the engine has to accept every query the course gives as right.
        const heard = [], box = vm.createContext({ postMessage: m => heard.push(m) });
        box.importScripts = (...l) => l.forEach(f => vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/kql', f), 'utf8'), box));
        vm.runInContext(fs.readFileSync(path.join(ROOT, 'js/kql/lang-worker.js'), 'utf8'), box);
        box.onmessage({ data: { tables: (await load('certs/sc200/data.js')).COLS } });
        const right = (await load('certs/sc200/jobs.js')).JOBS.map(([g, , q]) => [g, q]);
        for (const [id, get] of Object.entries(cert.lessons)) for (const x of Object.values((await get()).default.data)) for (const t of x?.tasks || []) if (String(t.a).includes('|')) right.push([`${id} ${t.id}`, t.a]);
        for (const [n, q] of right) { box.onmessage({ data: { id: 1, q } }); const m = heard.pop().marks[0]; if (m) report('js/kql/lang-worker.js', 'editor', `"${n}" is right, but the editor underlines "${q.slice(m.at, m.end)}": ${m.text}`); }
      } else if (cert.key === 'ms700') {
        const { CMDS } = await load('js/teams/cmds.js');
        for (const f of walk('js/teams').filter(f => /cmds-/.test(f))) await load(f);
        needs.push(...Object.values(CMDS).map(c => c.name), ...(await load('js/teams/ps.js')).COMMANDS);
      }
      for (const c of needs) if (!names.includes(c.toLowerCase())) report(file, 'command', `${c} has no explanation`);
      names.forEach((n, i) => { if (names.indexOf(n) !== i) report(file, 'command', `${n} is listed twice`); });
    }
    // The same for the consoles of Network+. Its jobs also run, line by line, on a fresh practice network.
    if (cert.commands && cert.key === 'netplus') {
      const { COMMANDS, NOT_HERE, placeOf, match } = await cert.commands(), names = COMMANDS.flatMap(([, l]) => l).map(c => c[0]), file = `${dir}/commands.js`;
      const [{ freshNet }, { makeEngine }, { cmdCommands }, { makePs }, { makeLinux }, { makeIos }, { words }] = await Promise.all(['model', 'engine', 'win-cmd', 'win-ps', 'linux', 'ios', 'common'].map(f => load(`js/net/${f}.js`)));
      const shells = () => {
        const E = makeEngine(freshNet()), cmd = cmdCommands(E, 'PC1');
        return { cmd, w: { run: l => { const w = words(l); return cmd[w[0].toLowerCase()](w.slice(1)); } }, p: makePs(E, 'PC1', cmd), l: makeLinux(E, 'LNX1'), s: makeIos(E, 'SW1'), r: makeIos(E, 'R1') };
      };
      const S = shells(), needs = (c, at) => { const n = match(c.replace(/ <if>(?= )/, ' gi1/0/1')); if (!n || !(at === 's' ? /[scr]/ : new RegExp(at)).test(placeOf(n))) report(file, 'command', `${c} has no explanation`); };
      for (const c of Object.keys(S.cmd)) if (!['target', 'nsQuery', 'nsHeader'].includes(c)) needs(c, 'w');
      for (const c of S.p.complete('').filter(c => /^\w+-\w+$/.test(c))) needs(c, 'p');
      for (const c of S.l.complete('')) needs(c, 'l');
      for (const c of S.s.commands) if (!/^(do )?<rest>$/.test(c)) needs(c, 's');
      names.forEach((n, i) => { if (names.indexOf(n) !== i) report(file, 'command', `${n} is listed twice`); });
      for (const n of NOT_HERE) if (!names.includes(n)) report(file, 'command', `${n} is in NOT_HERE, but not in the list`);
      for (const [title, , script] of (await cert.jobs()).JOBS) {
        const on = shells(), lines = script.split('\n'), here = !lines.some(l => NOT_HERE.has(match(l.slice(3))));
        for (const l of lines) {
          if (!on[l[0]] || !match(l.slice(3))) { report(`${dir}/jobs.js`, 'job', `"${title}": "${l}" has no explanation`); continue; }
          let out; try { out = here ? JSON.stringify(on[l[0]].run(l.slice(3))) ?? '' : ''; } catch (e) { out = '\\u0001' + e.message; }
          if (out.includes('\\u0001')) report(`${dir}/jobs.js`, 'job', `"${title}": "${l}" fails in the practice console`);
        }
      }
    }
    // The list of commands: every topic has an area and a line that says what it is about, both short enough for one line.
    if (cert.jobs) {
      const { COMMANDS, AREAS } = await cert.commands(), file = `${dir}/commands.js`, topics = AREAS.flatMap(([, t]) => t), groups = COMMANDS.map(c => c[0]);
      for (const g of groups) if (topics.filter(t => t[0] === g).length !== 1) report(file, 'topic', `"${g}" has to be in AREAS once`);
      for (const [t, about] of topics) {
        if (!groups.includes(t)) report(file, 'topic', `AREAS names "${t}", which has no commands`);
        if (!about || about.length > 56 || t.length > 38) report(file, 'topic', `"${t}" needs a name of 38 characters or less, and a text of 56 or less`);
      }
    }
    // The search for commands: every job uses explained commands, and what people type finds the right job first.
    if (cert.jobs) {
      const m = await cert.jobs(), c = await cert.commands(), file = `${dir}/jobs.js`, names = new Set(c.COMMANDS.flatMap(([, l]) => l).map(x => x[0].toLowerCase()));
      const search = (await load('js/cmdsearch.js')).makeSearch({ ...m, COMMANDS: c.COMMANDS });
      m.JOBS.forEach(([title, words, script], i) => {
        if (!title || !words || !script) report(file, 'job', `job ${i + 1} is not complete`);
        if (m.JOBS.findIndex(j => j[0] === title) !== i) report(file, 'job', `"${title}" is listed twice`);
        if (!m.RULES.used) for (const [n] of (script || '').matchAll(/\b[A-Z][a-z]+-[A-Z]\w+/g)) if (!names.has(n.toLowerCase())) report(file, 'job', `"${title}": ${n} has no explanation`);
        if (!search(title || '').jobs.some(j => j[0] === title)) report(file, 'job', `searching for "${title}" does not find it`);
      });
      for (const [q, want] of m.TESTS) { const got = search(q).jobs[0]?.[0]; if (got !== want) report(file, 'job', `"${q}" finds "${got}" first, not "${want}"`); }
    }
    for (const g of cert.pbqs ? await cert.pbqs() : []) {
      if (!cert.objectives.some(o => o.id === g.obj)) report(`${dir}`, 'exam', `answer grid "${g.id}": "${g.obj}" is not an objective`);
      if (g.type === 'grid') for (const c of g.rows.flatMap(r => r.cells || [])) if (c.opts && !(c.a >= 0 && c.a < c.opts.length)) report(`${dir}`, 'exam', `answer grid "${g.id}" has an answer that is not an option`);
    }
  }
  LESSONS.subnet = 'The learner is on the subnetting page: every type of IPv4 subnetting question on Network+ (network and broadcast addresses, usable hosts, CIDR to mask, which subnet a host is in, splitting a block, VLSM), with a method for each.';

  /* ── 3. The old site's routes still land somewhere ── */
  linksResolve('js/app.js', read('js/app.js'));
  for (const m of read('js/site.js').matchAll(/'(#|pages\/)([\w.-]+)'/g)) {
    if (m[1] === '#' ? !pageRoutes.has(m[2]) : !exists(m[1] + m[2])) report('js/site.js', 'route', `${m[1]}${m[2]} does not exist`);
  }

  /* The AZ-900 days teach too. Their tables and traps keep their own length, so only the figures have limits. */
  const { TEACH } = await load('pages/az900-teach.js');
  for (const m of read('pages/az900.html').matchAll(/<article[^>]*id="(day-\d)"[\s\S]*?<\/article>/g)) {
    const data = TEACH[m[1]], keys = [...m[0].matchAll(/data-w="\w+" data-d="(\w+)"/g)].map(x => x[1]);
    for (const k of keys) if (!data?.[k]) report('pages/az900-teach.js', 'widget', `${m[1]} has no data "${k}"`);
    for (const k of Object.keys(data || {})) if (!keys.includes(k)) report('pages/az900-teach.js', 'widget', `${m[1]} does not show "${k}"`);
    if (data) teaching('pages/az900-teach.js', [{ html: m[0] }], data, { prose: false, where: `${m[1]}: ` });
  }

  /* Its questions: every group of the outline has some, is taught on a day that exists, and every answer is an option. */
  {
    const { default: az } = await load('certs/az900/catalog.js'), BANK = await az.bank(), file = 'certs/az900/bank.js', page = read(az.page), known = id => az.objectives.some(o => o.id === id);
    for (const o of az.objectives) {
      if (!(BANK[o.id]?.length > 9)) report(file, 'quiz', `group ${o.id} needs ten or more questions`);
      if (!page.includes(`id="${o.day}"`)) report('certs/az900/catalog.js', 'route', `${o.id} points to #${o.day}, which does not exist`);
    }
    for (const [id, qs] of Object.entries(BANK)) { if (!known(id)) report(file, 'quiz', `"${id}" is not a group`); qs.forEach((q, i) => question(file, `${id} question ${i + 1}`, q)); }
    for (const g of await az.pbqs()) if (!known(g.obj) || g.rows.some(r => r.cells.some(c => !(c.a >= 0 && c.a < c.opts.length)))) report(file, 'exam', `answer grid "${g.id}" is not complete`);
    for (const [k, m] of Object.entries(az.exam.modes)) if (m.of !== m.mcq + m.pbq) report('certs/az900/catalog.js', 'exam', `exam mode "${k}" does not add up`);
  }

  /* ── The network lab: its networks work, and its packets can be read and filtered ── */
  {
    const [{ makeSim }, M, P, { STARTS }] = await Promise.all(['sim', 'model', 'packets', 'starts'].map(f => load(`js/netlab/${f}.js`))), no = msg => report('js/netlab/sim.js', 'netlab', msg);
    const office = STARTS[0].make(), sim = makeSim(office); sim.settle(); const pc = office.devices.PC1.nics[0];
    if (!/^192\.168\.10\.1\d\d$/.test(pc.ip)) no(`PC1 got ${pc.ip} from the DHCP server`);
    if (!sim.ping('PC1', '192.168.20.10').ok) no('PC1 cannot ping SRV1');
    if (!/Welcome/.test(sim.tcp('PC1', '192.168.20.10', 80, { http: { host: 'srv1', ua: 'curl' } }).page)) no('the web page does not load');
    if (sim.tcp('PC1', '192.168.20.10', 443).state !== 'closed' || sim.tcp('SRV1', pc.ip, 3389).state !== 'filtered') no('a closed port or a firewall answers wrongly');
    if (sim.resolve('PC1', 'srv1').answers?.[0].data !== '192.168.20.10' || sim.resolve('PC1', 'nobody').err !== 'nxdomain' || !sim.resolve('PC1', '192.168.20.10', { type: 'PTR' }).ok) no('DNS answers wrongly');
    for (const how of ['icmp', 'udp']) if (sim.trace('PC1', '192.168.20.10', how).hops.map(h => h.ip).join() !== '192.168.10.1,192.168.20.10') no(`traceroute over ${how} takes the wrong path`);
    if (sim.ping('PC1', '10.9.9.9').fail !== 'netunreach' || sim.ping('PC1', '192.168.20.99').fail !== 'arp' || sim.ping('PC1', '192.168.10.99').at !== 'PC1') no('an address that does not exist fails for the wrong reason');
    const count = sim.frames.length; if (!sim.trip('PC1', '192.168.20.10').ok || sim.frames.length !== count) no('trip() leaves packets behind');
    // Three switches in a ring: spanning tree must stop the loop.
    const ring = M.emptyNet(); for (const k of ['pc', 'pc', 'switch', 'switch', 'switch']) M.addDevice(ring, k);
    for (const [a, b] of [['PC1', 'SW1'], ['PC2', 'SW3'], ['SW1', 'SW2'], ['SW2', 'SW3'], ['SW3', 'SW1']]) M.connect(ring, a, b);
    [1, 2].forEach(n => Object.assign(ring.devices[`PC${n}`].nics[0], { dhcp: false, ip: `10.0.0.${n}`, prefix: 24 }));
    const loop = makeSim(ring); loop.settle(); if (!loop.ping('PC1', '10.0.0.2').ok || loop.frames.length > 20) no(`a ring of switches: ${loop.frames.length} frames for one ping`);

    const packets = P.readCapture(sim.frames), fields = new Set(packets.flatMap(p => Object.keys(p.f)));
    for (const f of fields) if (!P.FIELDS[f] && f !== 'http.header') report('js/netlab/packets.js', 'netlab', `field "${f}" is not in FIELDS`);
    for (const f of Object.keys(P.FIELDS)) if (!fields.has(f) && !['dns.cname'].includes(f)) report('js/netlab/packets.js', 'netlab', `no packet has the field "${f}"`);
    const bad = packets.find(p => JSON.stringify(p.layers).includes('[incorrect]')); if (bad) report('js/netlab/packets.js', 'netlab', `packet ${bad.no} has a wrong checksum`);
    for (const [q, n] of [['ip.addr == 192.168.20.0/24 && icmp.type in {8, 0}', 1], ['!(arp or ip)', 0], ['tcp.flags.syn == 1 and not tcp.flags.ack == 1', 1], ['dns.qry.name contains "srv1"', 1], ['ip.ttl < 2', 1]]) { const t = P.makeFilter(q); if (t.error || packets.some(t.test) !== !!n) report('js/netlab/packets.js', 'netlab', `filter "${q}": ${t.error || 'wrong packets'}`); }
    // The internet, NAT and access lists, set up in the console the way a reader does it.
    const web = STARTS.find(s => s.id === 'online').make(), E = makeSim(web); M.addDevice(web, 'pc'); M.connect(web, 'PC3', 'Internet'); E.settle();
    const { makeIos } = await load('js/net/ios.js'), R1 = makeIos(E, 'R1'), ios = (...a) => a.map(c => { const o = [R1.run(c)].flat().join('\n'); if (/% /.test(o)) no(`R1: "${c}" answers ${o.trim()}`); return o; }).at(-1), open = (k, h) => { const ip = E.resolve(k, h).answers?.at(-1)?.data, r = ip && E.tcp(k, ip, 80, { http: { host: h, ua: 'curl' } }); return /200 OK/.test(r?.page || ''); };
    R1.setPriv(true); const sent = () => P.readCapture(E.frames.filter(f => f.from === 'R1' && f.to === 'Internet'));
    if (!open('PC1', 'www.example.com') || E.resolve('PC1', 'nobody.example.com').err !== 'nxdomain') no('the internet can\'t be reached by name');
    if (!E.ping('PC1', '8.8.8.8').ok || !E.ping('PC2', '8.8.8.8').ok || new Set(E.nat('R1').filter(t => t[0] === 'icmp' && t[3].startsWith('8.8.8.8')).map(t => t[1])).size !== 2) no('two PCs that ping the same address need two entries in the NAT table');
    if (sent().some(p => /^192\.168\./.test(p.src))) no('a private address leaves for the internet');
    for (const how of ['icmp', 'udp']) if (E.trace('PC1', '198.51.100.80', how).hops.map(h => h.ip).join() !== '192.168.10.1,203.0.113.1,198.51.100.1,198.51.100.80') no(`traceroute over ${how} to the internet takes the wrong path`);
    if (web.devices.PC3.nics[0].ip !== '203.0.113.11' || open('PC3', '203.0.113.2')) no('a PC on the internet has the wrong address, or reaches the office without a port forward');
    ios('conf t', 'ip nat inside source static tcp 192.168.20.10 80 interface gi0/1 80', 'ip access-list extended OUT_IN', 'permit tcp any any eq www', 'permit udp host 8.8.8.8 eq domain any', 'interface gi0/1', 'ip access-group OUT_IN in', 'end');
    if (!open('PC3', '203.0.113.2')) no('the port forward does not work'); if (open('PC1', 'www.example.com')) no('an access list lets the replies in without a rule for them');
    ios('conf t', 'ip access-list extended OUT_IN', '15 permit tcp any any established', 'end'); if (!open('PC1', 'www.example.com')) no('"established" does not let replies in');
    if (!E.ping('PC3', '203.0.113.2').filtered || !/\n {4}15 permit tcp any any established \(\d+ matches\)/.test(ios('show ip access-lists OUT_IN'))) no('the hidden deny or the counters of an access list are wrong');
    const cfg = ios('show running-config'); for (const t of [' ip nat outside\n ip access-group OUT_IN in', 'ip nat inside source static tcp 192.168.20.10 80 interface GigabitEthernet0/1 80', ' 20 permit udp host 8.8.8.8 eq domain any']) if (!cfg.includes(t)) no(`the running configuration lacks "${t}"`);
    if (P.readCapture(E.frames).some(p => JSON.stringify(p.layers).includes('[incorrect]'))) no('a translated packet has a wrong checksum');
    const A = await load('js/net/acl.js'), fits = (t, p) => A.matches(A.parseRule('permit', t.split(' '), !/^(any|host|\d)/.test(t)).rule, { src: '10.1.1.5', dst: '10.2.2.9', ...p }), T = (sport, dport, flags = 'S') => ({ tcp: { sport, dport, flags } });
    for (const [t, p, want] of [['any', {}, 1], ['10.1.1.5', {}, 1], ['10.1.1.0 0.0.0.3', {}, 0], ['10.1.1.0 0.0.0.255', {}, 1], ['ip host 10.1.1.5 host 10.2.2.9', {}, 1], ['tcp any any eq 23', T(4000, 23), 1], ['tcp any eq 23 any', T(4000, 23), 0], ['tcp any any range 20 25', T(4000, 26), 0], ['tcp any any gt 1023', T(80, 4000, 'SA'), 1], ['tcp any any established', T(80, 4000), 0], ['udp any any', T(1, 2), 0], ['icmp any any echo', { icmp: { type: 0 } }, 0]]) if (fits(t, p) !== !!want) report('js/net/acl.js', 'netlab', `"permit ${t}" should ${want ? '' : 'not '}fit ${JSON.stringify(p)}`);
    for (const t of ['tcp any', 'ip any any eq 80', 'tcp any any eq', 'foo any any', 'tcp any any eq 70000', 'udp any any established']) if (A.parseRule('permit', t.split(' '), true).rule) report('js/net/acl.js', 'netlab', `"permit ${t}" should be refused`);
    // A firewall, set up in its console: nothing passes at first, one rule opens the way out, and replies need no rule.
    const { makeFortios } = await load('js/net/fortios.js'), fn = M.emptyNet(); for (const k of ['pc', 'firewall', 'internet', 'pc']) M.addDevice(fn, k); M.connect(fn, 'PC1', 'FW1', 'eth0', 'port2'); M.connect(fn, 'FW1', 'Internet', 'port1', 'Line 1'); M.connect(fn, 'PC2', 'Internet');
    Object.assign(fn.devices.PC1.nics[0], { dhcp: false, ip: '10.0.0.5', prefix: 24, gw: '10.0.0.1', dns: ['8.8.8.8'] }); const F = makeSim(fn), con = makeFortios(F, 'FW1'), forti = (...a) => a.map(c => { const o = [con.run(c)].flat().filter(x => typeof x === 'string').join('\n'); if (/parse error|Command fail/.test(o)) no(`FW1: "${c}" answers ${o.trim()}`); return o; }).at(-1), page = (k, h) => { const ip = F.resolve(k, h).answers?.at(-1)?.data; return !!ip && /200 OK/.test(F.tcp(k, ip, 80, { http: { host: h, ua: 'curl' } }).page || ''); };
    F.settle(); forti('conf sys int', 'edit port1', 'set ip 203.0.113.2/29', 'next', 'edit port2', 'set ip 10.0.0.1 255.255.255.0', 'end', 'config router static', 'edit 0', 'set gateway 203.0.113.1', 'set device port1', 'end');
    if (F.ping('PC1', '8.8.8.8').ok || !F.ping('PC1', '10.0.0.1').ok || !/no policy allows it/.test(F.drops.map(d => d.why).join())) no('a firewall without rules lets a packet through, or does not say why it stops');
    forti('config firewall policy', 'edit 0', 'set name "Out"', 'set srcintf port2', 'set dstintf port1', 'set srcaddr all', 'set dstaddr all', 'set service DNS HTTP', 'set action accept', 'set nat enable', 'end');
    if (!page('PC1', 'www.example.com') || F.ping('PC1', '8.8.8.8').ok || F.ping('PC2', '10.0.0.5').ok) no('the rule of the firewall lets through too much or too little');
    if (!/tcp +\d+ +10\.0\.0\.5:\d+ +203\.0\.113\.2:\d+ +198\.51\.100\.80:80 +-/.test(forti('get system session list')) || !/set service "DNS" "HTTP"\n {8}set nat enable\n {4}next\nend/.test(forti('show firewall policy')) || !/S\* +0\.0\.0\.0\/0 \[10\/0\] via 203\.0\.113\.1, port1/.test(forti('get router info routing-table all'))) no('the console of the firewall shows something else than it does');
    for (const c of ['foo', 'config foo', 'show firewall foo']) if (!/Command fail/.test(con.run(c))) no(`FW1 accepts "${c}"`);
    forti('config firewall policy', 'edit 2'); if (!/Attribute 'srcintf' MUST be set/.test(con.run('next'))) no('the firewall accepts a rule with holes'); con.run('abort');
    for (const s of STARTS) { const net = s.make(), E = makeSim(net); E.settle(); const pc = net.devices.PC1, to = net.devices.SRV2 || net.devices.SRV1 || net.devices.PC2; if (pc && !E.ping('PC1', to.nics[0].ip).ok) no(`"${s.t}" does not work`); }
    const X = await load('js/netlab/missions.js'), WF = await load('js/netlab/wifi.js'), PL = await load('js/netlab/planlabs.js'), { ip2prefix } = await load('js/net/ip.js');
    // Wi-Fi: closer is stronger, channels disturb each other as they should, and a laptop that walks changes its access point and keeps its address.
    {
      const wn = STARTS.find(s => s.id === 'roam').make(), E = makeSim(wn), D = wn.devices, lap = D.LAP1; E.settle(); const near = E.air('LAP1'), ip = lap.nics[0].ip; if (!near.ap || !E.ping('LAP1', D.SRV1.nics[0].ip).ok) no('a laptop does not get through its access point');
      Object.assign(lap, { x: D[near.ap === 'AP1' ? 'AP2' : 'AP1'].x, y: .9 }); E.settle(); if (E.air('LAP1').ap === near.ap || lap.nics[0].ip !== ip || !E.ping('SRV1', ip).ok) no('a laptop that moved to the other access point is not reached there');
      for (const a of ['AP1', 'AP2']) D[a].radios['5'].on = false; const at = (c, x = .5) => { D.AP1.radios['2.4'].ch = 1; D.AP2.radios['2.4'].ch = c; lap.x = x; E.settle(); return E.air('LAP1'); };
      if (at(6).loss || !at(3).loss || at(1).loss || !at(1).shared.length) no('the channels of two access points disturb each other wrongly'); const s = [.14, .3, .5].map(x => WF.signal(D.AP1, '2.4', { x, y: .9 })); if (Math.abs(D.AP1.x - .14) < .01 && !(s[0] > s[1] && s[1] > s[2])) no('the signal does not fall with the distance');
      lap.wifi.pass = 'wrong-one'; E.settle(); if (E.air('LAP1').ap || E.ping('LAP1', D.SRV1.nics[0].ip).ok) no('a laptop joins with a wrong password');
      if (!/State +: disconnected/.test([(await load('js/net/win-cmd.js')).cmdCommands(E, 'LAP1').netsh(['wlan', 'show', 'interfaces'])].flat().join(''))) no('netsh shows a connection that is not there');
    }
    // A plan with a mistake is refused, each for its own reason.
    {
      const plan = { block: { net: '10.1.1.0', prefix: 24 }, rows: [{ name: 'A', need: 50, ends: [], hosts: [] }, { name: 'B', need: 20, ends: [], hosts: [] }] }, good = [{ net: '10.1.1.0', prefix: 26, gw: '10.1.1.1' }, { net: '10.1.1.64', prefix: 27, gw: '10.1.1.65' }], why = (i, o) => PL.judgePlan(plan, good.map((g, j) => (i === j ? { ...g, ...o } : g))).map(b => b.t).join();
      if (why(0, {})) no(`a right plan is refused: ${why(0, {})}`); for (const [i, o, t] of [[0, { prefix: 27 }, /needs 50/], [1, { net: '10.1.1.70' }, /inside a network/], [1, { net: '10.1.1.32', gw: '10.1.1.33' }, /overlaps/], [1, { net: '10.1.2.0', gw: '10.1.2.1' }, /not inside/], [1, { gw: '10.1.1.1' }, /outside/], [0, { gw: '10.1.1.63' }, /broadcast/]]) if (!t.test(why(i, o))) no(`the plan ${JSON.stringify(o)} should be refused as ${t}: ${why(i, o)}`);
    }
    if (X.MISSIONS.length % X.GROUPS.length) report('js/netlab/missions.js', 'netlab', 'the groups of broken networks are not equally long');
    // Every broken network, on every layout it can have: broken at the start, and repaired by its own steps.
    const looks = new Set();
    for (const [at, m] of X.MISSIONS.entries()) for (const layout of m.on) for (let i = 1; i <= 4; i++) {
      const seed = `${layout}-${i * 7919 + at * 104729}`, bad = msg => report('js/netlab/missions.js', m.id, `${seed}: ${msg}`), { net, tests, how, ...texts } = X.breakNet(m.id, seed), E = makeSim(net); E.settle(); looks.add(JSON.stringify([(net.devices.R1 || net.devices.FW1).ifs, texts.plan?.block]));
      if (X.tryNet(net, tests).every(x => x.ok)) bad('it is not broken at the start');
      if (/undefined|NaN|\[object/.test(JSON.stringify([texts.ticket, texts.hint, texts.why, how]))) bad('a text names something that is not there');
      for (const [k, ...c] of how) {
        const dev = net.devices[k], { set, tick, plan } = c[0];
        if (plan) { const wrong = PL.judgePlan(texts.plan, plan); if (wrong.length) bad(`its own plan is refused: ${wrong[0].t}`); PL.usePlan(net, texts.plan, plan); E.settle(); continue; }
        if (c[0].say) { for (const [f, v] of Object.entries(set || {})) if (WF.FIELD[f]) WF.setField(dev, f, v); if (set?.ip) Object.assign(dev.nics[0], { ip: set.ip, dhcp: false }); if (set?.gw) dev.nics[0].gw = set.gw; if (set?.mask) dev.nics[0].prefix = ip2prefix(set.mask); if (set?.pgw) dev.svc.pool = M.poolFor(set.pgw, ip2prefix(set.pmask)); if (set?.pdns) dev.svc.pool.dns = set.pdns; if (tick) dev.svc[tick] = true; M.services(dev); } else if (dev.nics) { if (!E.dhcp(k).ok) bad(`${k} gets no address`); } else { const q = dev.kind === 'fw' ? makeFortios(E, k) : makeIos(E, k); for (const line of c) if (/% |parse error|Command fail/.test([q.run(line)].flat().join('\n').replace(/%SYS\S+ /, ''))) bad(`${k} refuses "${line}"`); }
        E.settle();
      }
      for (const x of X.tryNet(net, tests)) if (!x.ok) bad(`after its own repair: ${x.t}: no`);
    }
    if (looks.size < 150) report('js/netlab/layouts.js', 'netlab', `only ${looks.size} different routers in all the broken networks`);
    for (const c of (await load('certs/secplus/captures.js')).default.cases) {
      const bad = msg => report('certs/secplus/captures.js', c.id, msg), ps = P.readCapture(c.make()), pass = q => { const t = P.makeFilter(q); if (t.error) bad(`filter ${q}: ${t.error}`); const n = t.error ? [] : ps.filter(t.test); if (!n.length) bad(`filter ${q} finds nothing`); return n; };
      if (ps.some(p => JSON.stringify(p.layers).includes('[incorrect]'))) bad('a packet has a wrong checksum');
      c.quick.forEach(pass);
      c.steps.forEach((s, i) => { const n = pass(s.filter); if (s.o ? s.o.filter(x => x[1]).length !== 1 : !n.length || n.length === ps.length || !n.some(s.want)) bad(`question ${i + 1}: its own answer does not fit`); });
    }
    // The firewall log labs, on many drawings: broken at the start, repaired by their own answer, and neither "deny all" nor "allow all" passes.
    const { build, trial, filter } = await load('js/fwlog.js');
    for (const l of (await load('certs/secplus/fwlogs.js')).default.labs) for (let i = 1; i <= 40; i++) {
      const w = build(l, i * 7919), bad = msg => report('certs/secplus/fwlogs.js', l.id, `drawing ${i}: ${msg}`), after = f => { const d = structuredClone(w.d); f(d); return trial(w, d); }, found = w.lines.filter(filter(w.find));
      const all = act => after(d => d.policies.unshift({ id: 99, from: ['any'], to: ['any'], src: ['all'], dst: ['all'], svc: ['ALL'], act, nat: true })).every(t => t.ok);
      if (trial(w, w.d).every(t => t.ok)) bad('nothing is wrong at the start'); if (all('deny') || all('accept')) bad('one rule for everything is accepted as a repair');
      trial(w, w.d).forEach((t, j) => { if (w.tests[j].pass && !t.ok) bad(`"${w.tests[j].t}" fails at the start`); }); after(w.fix).forEach((t, j) => { if (!t.ok) bad(`after its own repair, "${w.tests[j].t}" fails`); });
      if (!found.some(x => x.pass) || found.some(x => !w.bad.has(x.k))) bad(`the filter "${w.find}" finds the wrong lines`); if (w.lines.some(x => !w.bad.has(x.k) && !w.why[x.k])) bad('a wrong line has no reason');
      if (/undefined|NaN|\[object/.test(JSON.stringify([w.ask, w.note, w.hint, w.tip, w.done, w.tests, w.lines]))) bad('a text names something that is not there');
    }
    for (const q of ['ip.adr == 1', 'ip.addr = 1.1.1.1', 'tcp.port ==', '(arp', 'arp dns', '"x']) if (!P.makeFilter(q).error) report('js/netlab/packets.js', 'netlab', `filter "${q}" should be refused`);
  }

  /* ── 4. The API answers exactly what the pages can ask ── */
  const TOPICS = html.flatMap(f => [...read(f).matchAll(/<button[^>]*class="ai-explain-btn"[^>]*>/g)].map(m => {
    const t = m[0].match(/data-topic="([^"]+)"/);
    if (!t) report(f, 'ai-topic', '.ai-explain-btn needs a data-topic; the API only answers known topics');
    return t && strip(t[1]);
  })).filter(Boolean).sort();
  const file = 'api/_topics.js';
  const want = '/* Generated by `node tools/check.js --fix` from the lessons in certs/ and the pages in pages/. Do not edit. */\n'
    + Object.entries({ LESSONS, QUESTIONS, TOPICS }).map(([k, v]) => `export const ${k} = ${JSON.stringify(v, null, 1)};\n`).join('');
  if (!exists(file) || read(file).replace(/\r\n/g, '\n') !== want) {
    if (FIX) { fs.writeFileSync(path.join(ROOT, file), want); console.log(`Regenerated ${file}`); }
    else report(file, 'ai-topic', 'out of date with the lessons; run node tools/check.js --fix');
  }

  /* ── Report ── */
  const byRule = {};
  for (const p of problems) (byRule[p.rule] ||= []).push(p);
  for (const [rule, ps] of Object.entries(byRule)) {
    console.log(`\n${rule} (${ps.length})`);
    for (const p of ps) console.log(`  ${p.file}  ${p.msg}`);
  }
  console.log(problems.length ? `\n${problems.length} problem(s).` : 'All checks passed.');
  process.exit(problems.length ? 1 : 0);
})().catch(err => {
  console.error(err);
  process.exit(1);
});
