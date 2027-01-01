#!/usr/bin/env node
/*
 * tools/smoke.js — open every page and click through every interactive feature.
 *
 *   node tools/smoke.js [filter]      only scenarios whose "route  name" contains filter
 *   --shard 1/4                       only this part of them
 *
 * First, every route is opened at desktop and phone width: it must render, log no
 * errors, and not scroll sideways. Then each scenario acts the way a student would
 * and asserts the observable result. /api/explain and /api/progress run the real
 * handlers with Anthropic and Redis stubbed, so nothing leaves the machine. Set
 * KV_REST_API_URL and KV_REST_API_TOKEN to run the sync scenarios against a real
 * Redis REST endpoint instead. Exits non-zero on any failure. Dev-only, like
 * shot.js and snap.js.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { loadPlaywright, serve, open, ready, routes, slideMenu, switchOver, goBack } = require('./pw');

const ROOT = path.resolve(__dirname, '..');
const WORKERS = 4;
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
// Break-in labs: presses the main button of a part and waits for a comment that fits.
const actor = p => async (fig, re) => { await p.click(`${fig} [data-a=check]`); await p.waitForFunction(([f, r]) => new RegExp(r).test(document.querySelector(`${f}>.kq-msg`).textContent), [fig, re]).catch(async () => assert(false, `expected ${re}, got: ${await p.textContent(`${fig}>.kq-msg`)}`)); };
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}'));
const go = async (p, hash) => { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(100); await ready(p); };

/* Opens the tab, the group and the part that hold an element, by the buttons a reader uses. A page of one screen keeps them apart. */
async function reveal(loc) {
  await loc.waitFor({ state: 'attached' });
  await loc.evaluate(el => {
    const nth = x => [...x.parentElement.children].indexOf(x), press = (root, s) => root.querySelector(s)?.click(), gone = e => !e.checkVisibility();
    const pane = el.closest('.one-t>*'); if (pane && !pane.classList.contains('on')) press(pane.closest('.one'), `.one-h [data-tab="${nth(pane)}"]`);
    const group = el.closest('.gl-g'); if (group && !group.classList.contains('on')) press(group.closest('.one'), `[data-g="${[...group.parentElement.querySelectorAll('.gl-g')].indexOf(group)}"]`);
    for (const b of el.closest('[data-t]:has(>.one-half)')?.querySelectorAll(':scope>.one-half button') || []) if (gone(el)) b.click();
    for (const b of el.closest('.one')?.querySelectorAll('[data-sw],[data-v],.pbq-host .seg button') || []) if (gone(el) && !el.closest('.pg-off')) b.click(); // a narrow window shows the task or the tool
    for (const way of ['first', 'last']) for (let i = 0; i < 9 && el.closest('.pg-off'); i++) el.closest('.one').querySelectorAll(`.pgn.on button:${way}-child`).forEach(b => { if (b.checkVisibility()) b.click(); });
  });
  return loc;
}
/* Every press and every text of a scenario goes through reveal(). */
const revealing = p => { for (const m of ['click', 'fill', 'check', 'uncheck', 'hover', 'selectOption']) { const act = p[m].bind(p); p[m] = async (s, ...a) => { if (await p.locator('.wrap.one').count()) await reveal(p.locator(s).first()); return act(s, ...a); }; } return p; };

/* Opens a topic of a command list: an area and a button, or the drop-down menu on a phone. */
async function openList(p, name) {
  await reveal(p.locator('.cmdl')).catch(() => {});
  if (!await p.isVisible('.cmdl-a')) return p.selectOption('.cmdl select', { label: name });
  const pick = p.locator('.cmdl-i button', { has: p.locator('b').getByText(name, { exact: true }) });
  await p.locator('.cmdl-a button').nth(await pick.evaluate(b => [...b.closest('.cmdl-i').children].indexOf(b.parentElement))).click();
  await pick.click();
}

/* Type a command into the visible console and wait until it stops running. */
async function run(p, scope, cmd) {
  const input = p.locator(`${scope} .term .inl input`);
  await input.fill(cmd);
  await input.press('Enter');
  await p.waitForFunction(s => { const i = document.querySelector(`${s} .term .inl input`); return i && !i.disabled && !i.value; }, scope, { timeout: 20000 });
  return p.locator(`${scope} .term`).textContent();
}

/* A form of several parts has its Save button on the last one. */
const saveForm = async p => { for (let i = 0; i < 9 && !await p.locator('.po-bar [data-a=save]').isVisible(); i++) await p.click('.po-bar [data-a=next]'); await p.click('.po-bar [data-a=save]'); };

/* The menu of a practice portal is a drop-down when the window is small. */
const menuTo = async (p, a) => { const m = await reveal(p.locator('.po-nav')); if (await m.locator('select').isVisible()) await m.locator('select').selectOption(a); else await p.click(`.po-menu [data-p="${a}"]`); };

/* Follows "Show me how" of every task of a portal lab through the page. Every task must be accepted, and nothing else broken. */
async function followLab(p, lab, course) {
  await p.click(`[data-id="${lab.id}"]`);
  const view = p.locator('.po-view'), in_ = async l => (await reveal(l), l), step = async ([op, a, v]) => {
    if (op === 'go') await menuTo(p, a);
    if (op === 'row') await (await in_(view.locator('.po-row', { hasText: a }).first())).click();
    if (op === 'act') await (await in_(p.locator('.po-main [data-act]').getByText(a, { exact: true }))).click();
    if (op === 'set') {
      const f = view.locator(`[data-f="${a}"]`), tab = view.locator(`.po-steps [data-s="${await f.evaluate(x => x.closest('[data-step]').dataset.step)}"]`);
      if (await tab.count()) await tab.click(); await in_(f);
      if (await f.locator('select').count()) await f.locator('select').selectOption({ label: v });
      else if (Array.isArray(v)) for (const c of await f.locator('.po-many input').all()) await c.setChecked(v.includes(await c.getAttribute('value')));
      else if (typeof v === 'boolean') await f.locator('input').setChecked(v);
      else await f.locator('input,textarea').fill(v);
    }
    if (op === 'save') { const last = view.locator('.po-steps [data-s]').last(); if (await last.count()) await last.click(); await saveForm(p); }
    assert(!await p.locator('.po-say.bad').count(), `${lab.id}: ${op} ${a || ''} is refused: ${await p.locator('.po-say').textContent()}`);
  };
  for (const [i, t] of lab.tasks.entries()) {
    for (const s of t.how) await step(s);
    await p.click('[data-a=check]');
    assert(await p.locator(`.po-tasks [data-t="${i}"].ok`).count(), `${lab.id}: task ${i + 1} is not accepted after its own steps`);
  }
  assert(await p.locator('.po-tb>ol>li.ok').count() === lab.tasks.length && !await p.locator('.po-score span').count(), `${lab.id}: ${await p.locator('.po-score').textContent()}`);
  assert((await saved(p)).courses[course].pbq[lab.id].best === 100, `${lab.id}: the result is not saved`);
  await p.click('[data-a=list]');
}

/* Every query task, settings screen and row picker of a lesson must accept the answer it shows. */
async function exercises(p, id, course = 'sc200') {
  await p.waitForFunction(() => [...document.querySelectorAll('[data-w]')].every(x => x.firstElementChild));
  const right = async (box, name) => assert(/^(Right|All of them)/.test(await box.locator('.kq-msg').textContent()), `${name}: its own answer is not accepted: ${await box.locator('.kq-msg').textContent()}`);
  for (const [sel, show, go] of [['.kq', 'answer', 'run'], ['.fm', 'show', 'check'], ['.lg', 'show', 'check']]) for (const box of await p.locator(sel).all()) {
    if (!await box.locator(`[data-a=${show}]`).count()) continue;
    const tabs = await box.locator('.kq-nav button').all();
    for (const b of tabs.length ? tabs : [null]) { await b?.click(); await box.locator(`[data-a=${show}]`).click(); await box.locator(`[data-a=${go}]`).click(); await right(box, b ? await b.textContent() : sel); }
  }
  // A lesson's own figures: with a Show answer button, every step must end in the green message.
  const own = await p.evaluate(async ([c, i]) => Object.keys((await import(`/certs/${c}/obj-${i}.js`)).default.widgets || {}), [course, id]);
  for (const w of own) for (const box of await p.locator(`[data-w="${w}"]`).all()) {
    if (!await box.locator('[data-a=show]').count()) continue;
    const tabs = await box.locator('.kq-nav button').all(), msg = box.locator('.kq-msg').first(), ok = async () => /\bok\b/.test(await msg.getAttribute('class'));
    for (const b of tabs.length ? tabs : [null]) {
      await b?.click(); await box.locator('[data-a=show]').click();
      if (w === 'workbook' && b === tabs[0]) await box.locator('[data-t="2"]').click();   // the answer is a tile that the reader taps
      if (!await ok()) await box.locator('[data-a=check],[data-a=make],[data-a=run]').first().click();
      assert(await ok(), `${w}${b ? ` ${await b.textContent()}` : ''}: its own answer is not accepted: ${await msg.textContent()}`);
    }
  }
  // Teaching figures: exactly one answer of a question is right, and what the reader recalls is saved.
  for (const el of await p.locator('[data-w=ask]').all()) {
    let good = 0;
    for (const b of await el.locator('[data-k]').all()) { await b.click(); if (/\bok\b/.test(await el.locator('.kq-msg.on').getAttribute('class'))) good++; }
    assert(good === 1, `ask: ${good} right answers in "${await el.locator('.tc-q').textContent()}"`);
  }
  // A query taken apart is also shown whole: its steps cover every line of the block above them.
  for (const el of await p.locator('[data-w=kqlflow]').all()) {
    const n = await el.locator('.kc>span').count(), last = await el.locator('li small').first().evaluate(x => x.closest('ol').lastElementChild.querySelector('small').textContent);
    assert(n > 1 && last.endsWith(` ${n}`), `kqlflow: the block has ${n} lines, the last step says "${last}"`);
  }
  const rec = p.locator('[data-w=recall]');
  if (await rec.count()) { await rec.locator('[data-v=yes]').first().click(); assert(/^1 of/.test(await rec.locator('.hintx').textContent()), 'recall: the count did not change'); }
  for (const el of await p.locator('[data-w=triage]').all()) {
    const hits = await p.evaluate(async ([c, id, d]) => (await import(`/certs/${c}/obj-${id}.js`)).default.data[d].rows.map(r => r.hit), [course, id, await el.getAttribute('data-d')]);
    for (let i = 0; i < hits.length; i++) if (hits[i]) await el.locator(`[data-r="${i}"]`).click();
    await el.locator('[data-a=check]').click(); await right(el, 'triage');
  }
}

/* Answer the quiz question on screen, right or wrong, using the lesson's own data. */
async function answer(p, right) {
  const picks = await p.evaluate(async good => {
    const { CERTS } = await import('/certs/index.js');
    // Lesson pages spell out acronyms in place (js/acro.js); drop those additions to get the authored text.
    const qt = document.querySelector('.qt').cloneNode(true);
    qt.querySelectorAll('.acx').forEach(x => x.remove());
    const text = qt.textContent;
    for (const f of CERTS.flatMap(c => Object.values(c.lessons))) {
      const q = (await f()).default.quiz.find(x => x.q === text);
      if (!q) continue;
      const a = [].concat(q.a);
      if (good) return a;
      const wrong = q.o.map((_, k) => k).filter(k => !a.includes(k));
      return [...wrong, ...a].slice(0, a.length);
    }
    return null;
  }, right);
  assert(picks, 'question on screen is not in any lesson');
  for (const k of picks) await p.click(`.opt[data-k="${k}"]`);
  const check = p.locator('.q [data-a=check]');
  if (await check.count()) await check.click();
  await p.waitForSelector('.fbk .why');
}

/* The tutor is switched off by an empty tutor-api tag. TUTOR scenarios run with it switched on. */
const TUTOR = 'tutor on';
const tutorOn = ctx => ctx.route(/\.html/, async r => {
  const res = await r.fetch();
  await r.fulfill({ response: res, body: (await res.text()).replace('name="tutor-api" content=""', 'name="tutor-api" content="/api/explain"') });
});

/* Every scenario runs with reduced motion, so a press has its result at once. MOTION scenarios see what a reader sees. */
const MOTION = 'motion on';
/* Sync is switched off the same way. SYNC scenarios run with it on, and get a second device to use. */
const SYNC = 'sync on';
const syncOn = ctx => ctx.route(u => ['/', '/index.html', '/netplus.html'].includes(u.pathname), async r => {
  const res = await r.fetch();
  await r.fulfill({ response: res, body: (await res.text()).replace('name="sync-api" content=""', 'name="sync-api" content="/api/progress"') });
});
const refocus = p => p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
const waitSaved = (p, test, arg) => p.waitForFunction(([f, a]) => new Function('s', 'a', `return ${f}`)(JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}'), a), [test, arg]);
const edit = (p, src) => p.evaluate(async f => { const { store } = await import('/js/store.js'); store.set(new Function('s', f)); }, src);
async function createCode(p) {
  await p.click('.side [data-a=sync]');
  await p.click('.syncbox [data-a=create]');
  const code = await p.textContent('.synccode code');
  await p.click('.syncbox [data-a=close]');
  return code;
}
async function enterCode(p, code) {
  await p.click('.side [data-a=sync]');
  await p.fill('.syncbox input', code);
  await p.click('.syncbox form .btn');
}

const SCENARIOS = [
  ['home', 'sync is hidden while it has no endpoint', async p => {
    assert(await p.locator('.side [data-a=sync]').count() === 0, 'sync button shows');
  }],
  ['home', 'two devices combine their progress, then pass on edits, undos and unknown fields', async (p, device) => {
    await edit(p, "s.done['1-1'] = 5; s.quiz['1-1'] = { best: 90, last: 60, runs: 3, t: 10 }; s.exams.push({ t: 1, scaled: 700 })");
    const code = await createCode(p);
    const q = await device();
    await edit(q, "s.done['1-2'] = 6; s.quiz['1-1'] = { best: 70, last: 70, runs: 1, t: 20 }; s.exams.push({ t: 2, scaled: 750 })");
    await enterCode(q, code.toLowerCase().replace(/-/g, ' '));
    await waitSaved(q, "s.done['1-1'] && s.done['1-2'] && s.exams.length === 2");
    const quiz = (await saved(q)).quiz['1-1'];
    assert(quiz.last === 70 && quiz.best === 90 && quiz.runs === 3, `quiz records merged wrongly: ${JSON.stringify(quiz)}`);
    assert(/^2\//.test(await q.textContent('.facts b')), 'home page did not repaint with the combined progress');
    await q.waitForTimeout(300); await refocus(p);
    await waitSaved(p, "s.done['1-2'] && s.exams.length === 2");
    await edit(p, "delete s.done['1-1']; s.future = { a: { t: 1, v: 0.5 } }");
    await p.waitForTimeout(3200); await refocus(q);
    await waitSaved(q, "!s.done['1-1'] && s.done['1-2'] && s.future && s.future.a.v === 0.5");
  }, SYNC],
  ['home', 'edits made on both devices while offline all survive', async (p, device) => {
    const code = await createCode(p), q = await device();
    await enterCode(q, code);
    await q.waitForSelector('.synccode');
    await p.context().setOffline(true); await q.context().setOffline(true);
    await edit(p, "s.done['2-1'] = 1; s.miss['a#1'] = { t: 50, n: 2 }");
    await edit(q, "s.done['3-1'] = 1; s.miss['a#1'] = { t: 10, n: 1, ok: 20 }");
    await p.context().setOffline(false); await q.context().setOffline(false);
    await waitSaved(p, "s.done['2-1']");
    for (const x of [p, q, p]) { await refocus(x); await x.waitForTimeout(400); }
    for (const x of [p, q]) {
      await waitSaved(x, "s.done['2-1'] && s.done['3-1']");
      assert(!(await saved(x)).miss['a#1'].ok, 'a newer miss was marked as answered');
    }
  }, SYNC],
  ['home', 'a wrong code says so, and disconnecting keeps progress', async p => {
    await edit(p, "s.done['1-1'] = 5");
    await enterCode(p, '1234');
    assert(/16 letters/.test(await p.textContent('.syncst')), 'a short code was accepted');
    await p.fill('.syncbox input', '0000-0000-0000-0000');
    await p.click('.syncbox form .btn');
    await p.waitForFunction(() => /No progress is saved/.test(document.querySelector('.syncst').textContent));
    await p.click('.syncbox [data-a=create]');
    await p.click('.syncbox [data-a=leave]');
    await p.waitForSelector('.syncbox form');
    assert((await saved(p)).done['1-1'], 'disconnecting lost progress');
    assert(await p.evaluate(() => localStorage.getItem('certstudy.sync.v1')) === null, 'still connected');
  }, SYNC],
  ['home', 'search finds a lesson and opens it', async p => {
    await p.keyboard.press('Control+k');
    await p.fill('.pal input', 'spanning tree');
    await p.waitForSelector('.pal .res a');
    await p.keyboard.press('Enter');
    await p.waitForFunction(() => location.hash.startsWith('#obj-'));
  }],
  ['home', 'theme button switches and persists', async p => {
    await p.click('.themebtn');
    assert(await p.evaluate(() => document.documentElement.dataset.theme) === 'light', 'theme did not switch');
    await p.reload(); await ready(p);
    assert(await p.evaluate(() => document.documentElement.dataset.theme) === 'light', 'theme did not persist');
  }],
  ['obj-2-1', 'lesson menu hides, stays hidden on every page, and comes back', async p => {
    const side = p.locator('.side'), b = p.locator('.top .menu');
    assert(!await b.isVisible(), 'there are two menu buttons');
    await p.locator('.side .foot').scrollIntoViewIfNeeded();
    await p.click('.side .brand');
    assert(!await side.isVisible() && await b.isVisible(), 'menu did not hide, or nothing brings it back');
    await go(p, 'obj-2-2');
    for (const page of ['sc200.html', 'pages/az900.html']) {
      assert(!await side.isVisible(), `menu came back before ${page}`);
      await p.goto(new URL(`/${page}`, p.url()).href); await ready(p);
    }
    assert(!await side.isVisible(), 'menu came back on AZ-900');
    await p.setViewportSize({ width: 390, height: 844 });
    await b.click();
    assert(await p.locator('.side.open').isVisible(), 'phone menu does not open while the wide one is hidden');
    await p.keyboard.press('Escape');
    assert(!await p.locator('.side.open').count(), 'phone menu did not close on Escape');
    await b.click(); await p.click('.side .brand');
    assert(!await p.locator('.side.open').count(), 'the top of the phone menu does not close it');
    await p.setViewportSize({ width: 1280, height: 900 });
    await b.click(); await p.reload(); await ready(p);
    assert(await side.isVisible(), 'menu did not come back');
  }],
  ...['home', 'sc200.html#obj-1-1a', 'ms700.html#labs', 'secplus.html#netlab', 'pages/az900.html#day-2', 'index.html'].map(r => [r, 'home and the theme are in the upper right corner, and the top bar names the course', async p => {
    for (const width of [1280, 360]) {
      await p.setViewportSize({ width, height: 800 });
      const far = await p.evaluate(() => innerWidth - document.querySelector('.themebtn').getBoundingClientRect().right);
      assert(far >= 8 && far < 36, `the theme button is ${far}px from the right edge at ${width}px`);
      if (r !== 'index.html') assert(await p.locator('.homebtn').isVisible() && await p.locator('.cname').isVisible(), `home or the course is missing at ${width}px`);
    }
  }]),
  ...[['pbq', '.pbq-card', '.pbq-host'], ['secplus.html#pbq', '.pbq-card', '.pbq-host'], ['secplus.html#labs', '.pbq-card', '.po'], ['sc200.html#labs', '.pbq-card', '.po'], ['ms700.html#labs', '.pbq-card', '.po']].map(([r, card, inside]) => [r, 'a press on the open page in the menu goes back to its list', async p => {
    await p.locator(card).nth(1).click(); await p.waitForSelector(inside);
    await p.evaluate(() => scrollTo(0, 400));
    await p.click('.side .nav a.on');
    await p.waitForSelector(card);
    assert(!await p.locator(inside).count() && await p.evaluate(() => scrollY) === 0, 'the list is not back, or not at its top');
  }]),
  ...['exam', 'pages/az900.html#exam'].map(r => [r, 'leaving a running exam through the menu asks first', async p => {
    await p.locator('.ex-mode').first().click(); await p.waitForSelector('.ex-shell');
    p.once('dialog', d => d.dismiss()); await p.click('.side .nav a.on');
    assert(await p.locator('.ex-shell').isVisible(), 'the exam is gone after Cancel');
    p.once('dialog', d => d.accept()); await p.click('.side .nav a.on');
    await p.locator('.ex-mode').first().waitFor();
    assert(!await p.locator('.ex-shell').count(), 'the exam is still there');
  }]),
  ['obj-1-2', 'a press on the open lesson in the menu goes back to its start', async p => {
    await p.click('.tabs [data-t=quiz]'); await p.evaluate(() => scrollTo(0, 300));
    await p.click('.side .nav a.on');
    assert(await p.locator('.tabs [data-t=learn].on').count() && await p.evaluate(() => scrollY) === 0, 'not at the start of the lesson');
  }],
  ['pages/az900.html#practice', 'a press on the open page in the menu goes up', async p => {
    await p.setViewportSize({ width: 1280, height: 400 }); await p.evaluate(() => scrollTo(0, 300)); await p.waitForTimeout(300);
    await p.click('.side .nav a.on');
    assert(await p.evaluate(() => scrollY) === 0, 'the page stayed where it was');
  }],
  ...['obj-1-2', 'pages/az900.html#day-1'].map(r => [r, 'a long page has buttons to its top and its end, and a short one has none', async p => {
    const [up, down] = [p.locator('.jump button').first(), p.locator('.jump button').last()], gap = () => p.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
    assert(await up.isDisabled(), 'it offers the top at the top');
    await down.click(); await p.waitForTimeout(100);
    assert(await gap() < 3 && await down.isDisabled(), 'it did not reach the end');
    await up.click(); await p.waitForTimeout(100);
    assert(await p.evaluate(() => scrollY) === 0, 'it did not reach the top');
    await p.evaluate(() => { location.hash = '#exam'; }); await p.waitForSelector('.ex-mode'); await p.waitForTimeout(100);
    assert(!await p.locator('.jump').isVisible(), 'a short page has them too');
  }]),
  ['home', 'certification menu leads to the AZ-900 page and back', async p => {
    await p.click('.certsel');
    await p.click('.certmenu a[href="pages/az900.html"]');
    await p.waitForSelector('.az-go');
    await p.click('.certsel');
    assert(new URL(await p.locator('.certmenu a', { hasText: 'SC-200' }).evaluate(a => a.href)).pathname === '/sc200.html', 'the menu on a page in pages/ points to the wrong folder');
    await p.keyboard.press('Escape');
    await p.click('.homebtn');
    await p.waitForURL(/index\.html$/); await ready(p);
    assert(await p.locator('.pk-card').count() > 1, 'did not return to the list of certifications');
  }],
  ['home', 'certification menu closes on Escape', async p => {
    await p.click('.certsel');
    await p.keyboard.press('Escape');
    assert(await p.locator('.certmenu').count() === 0, 'menu still open');
  }],
  ['home', 'links from the previous site still land', async p => {
    for (const [from, to] of [
      ['#/netplus/domain1/obj-1-7#cidr', '#obj-1-7'], ['#/netplus/pbq/subnet-calculator', '#subnet'], ['#/netplus/pbq/exam', '#exam'],
      ['#/netplus/pbq/wireless', '#pbq'], ['#/netplus/study-plans', '#plan'], ['#/netplus/overview', '#overview'], ['#/home', '#home'],
    ]) {
      await p.evaluate(h => { location.hash = h; }, from);
      await p.waitForFunction(h => location.hash === h, to, { timeout: 5000 }).catch(() => { throw new Error(`${from} did not reach ${to}`); });
      await ready(p);
    }
    await p.evaluate(() => { location.hash = '#/az104/az900-cram'; });
    await p.waitForSelector('.az-go');
  }],
  ['obj-1-1', 'mark complete persists across a reload', async p => {
    await p.locator('.lend [data-a=done]').click();
    assert((await saved(p)).done['1-1'], 'completion not stored');
    await p.reload(); await ready(p);
    assert(/Completed/.test(await p.locator('.lend [data-a=done]').textContent()), 'completion lost on reload');
  }],
  ['obj-1-1', 'flashcard flips and a rating is stored', async p => {
    await p.click('.tabs [data-t=cards]');
    await p.click('.fcbar [data-a=flip]');
    await p.click('.fcbar [data-r="2"]');
    assert(Object.keys((await saved(p)).cards).length === 1, 'rating not stored');
  }],
  ['obj-1-1', 'a full quiz scores, and 85% completes the objective', async p => {
    await p.click('.tabs [data-t=quiz]');
    while (await p.locator('.q .qn').count()) { await answer(p, true); await p.click('.fbk [data-a=next]'); }
    assert(await p.locator('.score b').first().textContent() === '100%', 'all right answers did not score 100%');
    const s = await saved(p);
    assert(s.quiz['1-1'].best === 100 && s.done['1-1'], 'score or completion not stored');
  }],
  ['obj-1-1', 'a missed question asks the tutor why, then returns in Mixed review', async p => {
    await p.click('.tabs [data-t=quiz]');
    await answer(p, false);
    await p.click('.fbk [data-a=why]');
    await p.waitForFunction(() => /Stubbed: The learner got this practice question wrong/.test(document.querySelector('.tu-log').textContent));
    await go(p, '#review');
    await p.waitForFunction(() => /1 missed question waiting/.test(document.querySelector('#rvinfo')?.textContent));
  }, TUTOR],
  ['obj-1-1', 'a lucky guess returns in Mixed review until answered sure', async p => {
    const open = async () => Object.values((await saved(p)).miss).filter(m => !m.ok).length;
    await p.click('.tabs [data-t=quiz]');
    await p.click('.conf [data-g="1"]');
    await answer(p, true);
    let s = await saved(p);
    assert(Object.values(s.ans)[0].v === .5 && await open() === 1, 'a guess before answering is not stored as one');
    await p.click('.conf [data-g=""]');
    assert(Object.values((await saved(p)).ans)[0].v === 1 && await open() === 0, 'switching back to Sure did not clear it');
    await p.click('.conf [data-g="1"]');
    assert(await open() === 1, 'marking a guess after answering did not reopen it');
    await go(p, '#review');
    await p.waitForFunction(() => /1 lucky guess waiting/.test(document.querySelector('#rvinfo')?.textContent));
    // The guess is somewhere in the shuffled set; answering the set right and sure clears it.
    while (await p.locator('.q .qhd').count()) { await answer(p, true); await p.click('.fbk [data-a=next]'); }
    assert(await open() === 0, 'a right, sure answer did not clear the guess');
  }],
  ['ready', 'readiness scores, fades, and reads old quiz results', async p => {
    await p.evaluate(() => {
      const D = 864e5, now = Date.now(), ans = {}, put = (id, n, v, days) => { for (let i = 0; i < n; i++) ans[`${id}#${i}`] = { t: now - days * D, v }; };
      put('1-1', 8, 1, 0); put('1-2', 8, 1, 67); put('1-3', 8, .5, 0); put('1-5', 2, 1, 0);
      localStorage.setItem('certstudy.progress.v1', JSON.stringify({ ans, quiz: { '1-4': { best: 90, last: 75, runs: 2, t: now } } }));
    });
    await p.reload(); await ready(p);
    const row = async id => (await p.locator(`.rd[href="#obj-${id}"]`).innerText()).replace(/\s+/g, ' ');
    for (const [id, want] of [['1-1', /100% Ready/], ['1-2', /Was 100%.* 50% Fading/], ['1-3', /50% Needs work/], ['1-4', /75% Close/], ['1-5', /2 of 8 answers.* 25% More answers/], ['5-5', /Not started/]]) assert(want.test(await row(id)), `${id} reads "${await row(id)}"`);
  }],
  ['ready', 'ready to book needs solid objectives and a good full practice exam', async p => {
    const says = async exams => {
      await p.evaluate(async exams => {
        const { default: c } = await import('/certs/netplus/catalog.js'), ans = {}, t = Date.now();
        for (const o of c.objectives) for (let i = 0; i < 8; i++) ans[`${o.id}#${i}`] = { t, v: 1 };
        localStorage.setItem('certstudy.progress.v1', JSON.stringify({ ans, exams }));
      }, exams);
      await p.reload(); await ready(p);
      return p.textContent('.rd-v b');
    };
    assert(await says([{ t: 1, mode: 'sprint', scaled: 900 }]) === 'One step left', 'a short exam is enough to book');
    assert(await says([{ t: 1, mode: 'full', scaled: 760 }]) === 'One step left', 'a narrow pass is enough to book');
    assert(await says([{ t: 1, mode: 'full', scaled: 850 }]) === 'Ready to book', 'a good full exam does not count');
  }],
  ['obj-5-3', 'STP is spelled out as spanning tree here, and as cable in 5.2', async p => {
    const shown = () => p.evaluate(() => { const a = document.querySelector('abbr[data-acr=STP]'); a.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); return document.querySelector('.acr-tip').textContent; });
    await p.waitForSelector('abbr[data-acr=STP]');
    assert(/Spanning Tree/.test(await shown()), '5.3 does not say Spanning Tree Protocol');
    await go(p, '#obj-5-2');
    await p.waitForSelector('abbr[data-acr=STP]');
    assert(/Shielded Twisted Pair/.test(await shown()), '5.2 does not say Shielded Twisted Pair');
  }],
  ['index.html', 'the home page shows progress in each course, and continues where the reader stopped', async p => {
    const card = k => p.locator(`.pk-card[data-cert=${k}]`);
    assert(/Not started/.test(await card('netplus').textContent()) && /Start with 1\.1/.test(await card('sc200').textContent()), 'a new reader does not get a start button');
    await p.evaluate(() => localStorage.setItem('certstudy.progress.v1', JSON.stringify({ done: { '1-1': 5, '1-2': 6 }, last: { id: '2-2', t: 7 }, courses: { sc200: { done: { '1-1a': 5 }, last: { id: '1-1b', t: 8 } } } })));
    await p.reload(); await ready(p);
    assert(/2 of 25 lessons done/.test(await card('netplus').textContent()), 'Network+ progress is missing');
    assert(/1 of 32 lessons done/.test(await card('sc200').textContent()), 'SC-200 progress is missing');
    await card('sc200').locator('.pri').click();
    await p.waitForURL(/sc200\.html#obj-1-1b$/); await ready(p);
    await p.click('.homebtn');
    await p.waitForURL(/index\.html$/); await ready(p);
    await card('netplus').locator('.pri').click();
    await p.waitForURL(/netplus\.html#obj-2-2$/);
  }],
  ['index.html', 'links from before the home page still open their Network+ page', async p => {
    const base = new URL('/', p.url()).href;
    for (const [from, to] of [['index.html#obj-2-2', 'netplus.html#obj-2-2'], ['#exam', 'netplus.html#exam'], ['#/netplus/domain1/obj-1-1', 'netplus.html#obj-1-1'], ['#/az104/x', 'pages/az900.html'], ['#/secplus/x', 'secplus.html'], ['pages/secplus.html', 'secplus.html']]) {
      await p.goto('about:blank'); await p.goto(base + from);
      await p.waitForURL(base + to, { timeout: 5000 }).catch(() => { throw new Error(`${from} opened ${p.url()}`); });
    }
  }],
  ['home', 'the certification menu opens SC-200, and progress stays apart', async p => {
    await edit(p, "s.done['1-1'] = 5");
    await p.click('.certsel');
    await p.click('.certmenu a[href="sc200.html"]');
    await p.waitForFunction(() => /SC-200/.test(document.title));
    await ready(p);
    assert(/^0\//.test(await p.textContent('.facts b')), 'Network+ progress shows in SC-200');
    await go(p, '#obj-3-1a');
    await p.locator('.lend [data-a=done]').click();
    const s = await saved(p);
    assert(s.done['1-1'] && !s.done['3-1a'] && s.courses.sc200.done['3-1a'], `progress is in the wrong place: ${JSON.stringify(s)}`);
    await p.click('.certsel');
    await p.click('.certmenu a[href="netplus.html"]');
    await p.waitForFunction(() => /Network\+/.test(document.title));
    await ready(p);
    assert(/^1\//.test(await p.textContent('.facts b')), 'Network+ progress was lost');
  }],
  ['sc200.html#obj-3-1a', 'a query task explains a mistake, then accepts the fix and remembers it', async p => {
    const box = p.locator('.kq').nth(1), msg = box.locator('.kq-msg'), ta = box.locator('textarea');
    await box.locator('[data-a=run]').click();
    assert(/must have the type bool/.test(await msg.textContent()) && /Line 2/.test(await msg.textContent()), `wrong message: ${await msg.textContent()}`);
    await ta.fill('EmailEvents\n| where DeliveryAction == "Junked"');
    await ta.press('Control+Enter');
    assert(/does not answer the task/.test(await msg.textContent()), 'a wrong answer was accepted');
    await ta.fill('EmailEvents\n| where DeliveryAction =~ "blocked"\n| project When = Timestamp, SenderFromAddress, Subject');
    await ta.press('Control+Enter');
    assert(/^Right/.test(await msg.textContent()), `a right answer was refused: ${await msg.textContent()}`);
    await p.reload(); await ready(p);
    await p.waitForSelector('.kq-nav');
    assert(await p.locator('.kq').nth(1).locator('.kq-nav .done').count() === 1, 'the finished task was not remembered');
  }],
  ...[...fs.readFileSync(path.join(ROOT, 'certs/index.js'), 'utf8').matchAll(/'\.\/(sc200|ms700|secplus)\/obj-([\w-]+)\.js'/g)].map(m => [`${m[1]}.html#obj-${m[2]}`, 'every exercise accepts its own answer', p => exercises(p, m[2], m[1])]),
  ['secplus.html#obj-4-8a', 'the log viewer filters and counts, explains a wrong line, and remembers the right one', async p => {
    await p.waitForSelector('.lg-o [data-l]');
    const box = p.locator('.lg'), msg = box.locator('.kq-msg'), check = box.locator('[data-a=check]');
    await box.locator('[data-src=dns]').click(); await box.locator('[data-by=dns] [data-c="0"]').click();
    await box.locator('[data-v]').first().click();
    assert(await box.locator('.lg-o [data-l]').count() === 12, 'tapping the largest count does not list the 12 lookups of the beacon');
    await box.locator('[data-src=web]').click(); await box.locator('.lg-f input').fill('dana paper -zip');
    assert(await box.locator('.lg-o [data-l]').count() > 0 && await box.locator('[data-l=zip]').count() === 0, 'a word with a minus does not hide lines');
    await box.locator('[data-l=page]').click(); await check.click();
    assert(/does not prove it/.test(await msg.textContent()) && /11 seconds later/.test(await msg.textContent()), `wrong message: ${await msg.textContent()}`);
    await box.locator('.lg-f input').fill(''); await box.locator('[data-l=zip]').click(); await check.click();
    assert(/^Right/.test(await msg.textContent()) && (await saved(p)).courses.secplus.labs['log:48a-in'], 'the right line was not accepted and saved');
  }],
  ['ms700.html#obj-1-3b', 'the PowerShell console explains a mistake, keeps changes, and accepts another way to the goal', async p => {
    await p.waitForSelector('.ps .kq-nav');
    const box = p.locator('.ps'), msg = box.locator('.kq-msg'), ta = box.locator('textarea'), go = async q => { await ta.fill(q); await ta.press('Control+Enter'); return msg.textContent(); };
    assert(/Did you mean New-CsTeamsUpdateManagementPolicy/.test(await go('New-CsTeamsUpdateManagmentPolicy -Identity x')), 'no help with a misspelled command');
    assert(/^It ran/.test(await go('Get-Team')), 'a command beside the goal was accepted');
    await go('$name = "Preview Testers"\nNew-CsTeamsUpdateManagementPolicy -Identity $name');
    assert(/^Right/.test(await go('Set-CsTeamsUpdateManagementPolicy "Preview Testers" -AllowPublicPreview Enabled')), 'New and then Set should reach the goal too');
  }],
  ['sc200.html#obj-2-1f', 'the case explains a wrong step, then closes when all are right', async p => {
    await p.waitForSelector('.l21f');
    const steps = await p.evaluate(async () => (await import('/certs/sc200/fig-2-1f.js')).STEPS.map(s => ({ kind: s.kind, o: (s.o || []).map(o => [o[1], o[2]]) })));
    const step = async (i, good) => {
      const q = steps[i], P = p.locator(`.l21f [data-s="${i}"]`);
      await p.click(`.l21f [data-i="${i}"]`);
      if (q.kind === 'one') return P.locator(`.l21f-o [data-k="${q.o.findIndex(o => o[0] === good)}"]`).click();
      for (let k = 0; k < q.o.length; k++) {
        if (q.kind === 'sort') await P.locator(`[data-k="${k}"][data-n="${good ? q.o[k][1] : 0}"]`).click();
        else if (good ? q.o[k][0] : k < 2) await P.locator(`[data-k="${k}"]`).click();
      }
      await P.locator('[data-a=check]').click();
    };
    await step(0, false);
    assert(await p.locator('.l21f .done').count() === 0, 'a wrong step was accepted');
    for (let i = 0; i < steps.length; i++) await step(i, true);
    assert(await p.locator('.l21f .done').count() >= steps.length, 'the case did not close');
  }],
  ['sc200.html#obj-3-1a', 'the SC-200 quiz scores and completes the lesson', async p => {
    await p.click('.tabs [data-t=quiz]');
    while (await p.locator('.q .qn').count()) { await answer(p, true); await p.click('.fbk [data-a=next]'); }
    assert((await saved(p)).courses.sc200.done['3-1a'], 'completion not stored for SC-200');
  }],
  ['sc200.html#obj-1-4b', 'the rule tuner misses the attack, then finds it once, and refuses a gap', async p => {
    await p.waitForSelector('.rt [data-n=alerts]');
    const set = (k, v) => p.click(`.rt [data-k=${k}][data-v="${v}"]`), n = k => p.textContent(`.rt [data-n=${k}]`);
    assert(await n('alerts') === '0' && /missed/.test(await p.textContent('.rt .kq-msg')), 'the first settings should miss the attack');
    await set('back', 864e5);
    assert(await n('alerts') === '291', `the lesson says 291 alerts, the tuner says ${await n('alerts')}`);
    await set('every', 36e5); await set('back', 36e5);
    assert(await n('incidents') === '1' && /One alert, one incident/.test(await p.textContent('.rt .kq-msg')), 'an hourly rule should make one incident');
    await set('back', 3e5);
    assert(/refuses/.test(await p.textContent('.rt .kq-msg')), 'a look-back shorter than the interval was accepted');
  }],
  ['sc200.html#obj-2-2b', 'live response refuses the basic role, then all six tasks can be done and are saved', async p => {
    await p.waitForSelector('.lr .term input');
    const msg = () => p.textContent('.lr .kq-msg'), show = async () => { await p.click('.lr [data-a=show]'); await p.press('.lr .term input', 'Enter'); };
    for (let i = 0; i < 3; i++) await show();
    await show();
    assert(/Refused/.test(await msg()), 'the basic role could remediate');
    await p.click('.lr [data-r="1"]');
    for (let i = 0; i < 4; i++) await show();
    assert(/All six done/.test(await msg()), `not finished: ${await msg()}`);
    assert(Object.keys((await saved(p)).courses.sc200.labs).filter(k => k.startsWith('lr:')).length === 6, 'the tasks were not saved');
    await p.click('.lr [data-a=reset]'); await p.click('.lr [data-r="1"]');
    await p.fill('.lr .term input', 'remediate process 7312'); await p.press('.lr .term input', 'Enter');
    await p.fill('.lr .term input', 'getfile C:\\Users\\sam.ortiz\\Downloads\\RemoteSupport.exe'); await p.press('.lr .term input', 'Enter');
    assert(/no copy to download/.test(await p.textContent('.lr .term')), 'a deleted file could still be downloaded');
  }],
  ...['home', 'sc200.html#home'].map(r => [r, 'the menu keeps numbers, titles and marks in straight columns', async p => {
    const bad = await p.evaluate(() => {
      const all = s => [...document.querySelectorAll(s)], edge = (els, side) => new Set(els.map(e => Math.round(e.getBoundingClientRect()[side]))).size;
      all('.dom').forEach(d => d.classList.add('open'));
      const out = [];
      // Once with every objective closed, once with every one open as a card.
      for (const on of [false, true]) {
        all('.sgrp').forEach(d => d.classList.toggle('open', on));
        for (const row of ['.dh>a', on ? '.sgrp>button' : '.sgrp>button, .dom .one', '.sgrp.open .items a']) {
          const rows = all(row.split(', ').map(r => r + '>:first-child').join(', '));
          if (rows.length && edge(rows, 'left') !== 1) out.push(`marks or numbers of ${row}`);
          if (rows.length && edge(rows.map(e => e.nextElementSibling), 'left') !== 1) out.push(`titles of ${row}`);
        }
        if (all('.dash').some(e => e.offsetWidth) && edge(all('.dash').filter(e => e.offsetWidth), 'right') !== 1) out.push('dashes');
        if (all('.dom .num').some(e => e.scrollWidth > e.clientWidth + 1)) out.push('a number runs into its title');
      }
      return out;
    });
    assert(!bad.length, `not lined up: ${bad.join(', ')}`);
  }]),
  ['secplus.html#obj-1-1b', 'an objective with one lesson opens in the menu like the others', async p => {
    assert(await p.locator('.dom .one').count() === 0, 'an objective is a plain link beside others that open');
    await p.click('.sgrp[data-g="1-2"] > button');
    assert(await p.locator('.sgrp[data-g="1-2"] .items a').count() === 1 && await p.locator('.sgrp[data-g="1-2"] .items a').isVisible(), 'its lesson is not shown');
    await p.click('.sgrp[data-g="1-2"] .items a');
    await p.waitForURL(/#obj-1-2$/); await ready(p);
    const shades = await p.evaluate(() => ['.dom.open>.dh', '.sgrp.open>button', '.dom .items a.on'].map(s => getComputedStyle(document.querySelector(s)).backgroundColor));
    assert(new Set(shades).size === 3, 'two levels of the menu have the same shade');
  }],
  ...['secplus.html#obj-1-1b', 'obj-1-2'].map(r => [r, 'a domain in the menu opens its overview page, a second press closes the list, and the arrow leaves the page alone', async p => {
    const box = p.locator('.dom[data-d="2"]'), hash = () => p.evaluate(() => location.hash), was = await hash();
    await box.locator('.dh > button').click();
    assert(await box.locator('.items').first().isVisible() && await hash() === was, 'the arrow left the page, or did not open the list');
    await box.locator('.dh > button').click();
    assert(!await box.locator('.items').first().isVisible(), 'the arrow did not close the list');
    await box.locator('.dh > a').click();
    await p.waitForSelector('.domp'); await ready(p);
    assert(await hash() === '#dom-2' && await box.locator('.items').first().isVisible(), 'the heading did not open its page and list');
    const [parts, lessons, all] = await p.evaluate(async () => { const { cert } = await import('/js/course.js'), $$ = s => document.querySelectorAll(s).length; return [$$('.dparts>div'), $$('.dparts .dl'), cert.objectives.filter(o => o.d === 2).length]; });
    assert(parts > 1 && lessons === all, `the page lists ${lessons} of ${all} lessons`);
    await box.locator('.dh > a').click();
    assert(!await box.locator('.items').first().isVisible() && await hash() === '#dom-2', 'a second press on the heading did not close the list');
    await box.locator('.dh > a').click();
    assert(await box.locator('.items').first().isVisible(), 'a third press on the heading did not open the list again');
    await p.click('.dparts .dl');
    await p.waitForURL(/#obj-2-1/);
  }]),
  ['sc200.html#obj-2-1d', 'the menu lists every part of the open objective and shows which are done', async p => {
    const parts = p.locator('.sgrp[data-g="2-1"] .items a');
    assert(await parts.count() === 7 && await parts.first().isVisible(), 'the parts of the open objective are not all listed');
    assert(await p.locator('.dom.open').count() === 1, 'a domain that is not being read is open');
    await p.locator('[data-a=done]').first().click();
    assert(await p.locator('.sgrp[data-g="2-1"] .chk.done').count() === 1 && await p.locator('.sgrp[data-g="2-1"] .pct').textContent() === '1 of 7', 'a finished part is not marked');
    await go(p, '#obj-2-2a');
    assert(await p.locator('.sgrp[data-g="2-1"] .dash').isVisible() && await p.locator('.sgrp[data-g="2-1"] .dash .k').count() === 1, 'the closed objective does not show its finished part');
  }],
  ['index.html', 'every course opens with its menu closed, from the home page and from another course, and never flashes open', async p => {
    await p.addInitScript(() => { const look = () => { if (document.querySelector('.dom.open, .sgrp.open')) window.wasOpen = true; requestAnimationFrame(look); }; look(); });
    const closed = async from => { await p.waitForSelector('.side .dom'); await ready(p); await p.waitForTimeout(300); assert(!await p.evaluate(() => window.wasOpen), `${p.url()} opened a list, coming from ${from}`); };
    const pages = ['netplus.html', 'sc200.html', 'ms700.html', 'secplus.html', 'pages/az900.html'];
    for (const page of pages) {
      await p.goto(new URL('/index.html', p.url()).href); await ready(p);
      await p.locator(`a[href^="${page}"]`).first().click(); await p.waitForURL(u => u.pathname === `/${page}`); await closed('the home page');
    }
    for (const page of pages) {
      await p.click('.certsel'); await p.locator(`.certmenu a[href$="${page}"]`).click(); await p.waitForURL(u => u.pathname === `/${page}`); await closed('another course');
    }
  }, MOTION],
  ...[['secplus.html#obj-1-1b', '#labs'], ['obj-2-2', '#exam'], ['pages/az900.html#day-3', '#practice']].map(([r, to]) => [r, 'the menu stands still when a reader goes from a lesson to a practice page', async p => {
    const row = p.locator(`.nav a[href="${to}"]`); await row.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
    const moved = await row.evaluate(async a => { const y = a.getBoundingClientRect().top, t = performance.now(); let most = 0; a.click(); while (performance.now() - t < 900) { await new Promise(requestAnimationFrame); most = Math.max(most, Math.abs(a.getBoundingClientRect().top - y)); } return most; });
    assert(moved < 1, `the pressed row moved ${moved}px`);
  }, MOTION]),
  ['sc200.html#home', 'a skill group in the menu opens, closes, and stays that way on the next page', async p => {
    const shown = g => p.locator(`.sgrp[data-g="${g}"] .items`).isVisible(), tap = g => p.click(`.sgrp[data-g="${g}"] > button`);
    await p.click('.dom[data-d="1"] .dh > button');
    assert(!await shown('1-1') && !await shown('1-2'), 'a group should not start open');
    await tap('1-1'); await tap('1-1'); await tap('1-2');
    assert(!await shown('1-1') && await shown('1-2'), 'the buttons did not open and close');
    await go(p, '#obj-1-3a');
    assert(!await shown('1-1') && await shown('1-2') && await shown('1-3'), 'the menu forgot its state, or hid the open lesson');
  }],
  ...[...[1, 2, 3, 4].map(n => ['sc200', `labs-${n}`]), ...[1, 2, 3, 4, 5].map(n => ['ms700', `labs-${n}`]), ['secplus', 'labs']].map(([c, f]) => [`${c}.html#labs`, `portal labs, ${f}.js: every task accepts its own steps, and the result is saved`, async p => {
    for (const lab of (await import(pathToFileURL(path.join(ROOT, `certs/${c}/${f}.js`)).href)).default) await followLab(p, lab, c);
  }]),
  ['sc200.html#labs', 'a portal lab says what is missing, and what was broken', async p => {
    await p.click('[data-id=lab-spray]');
    await menuTo(p, 'analytics');
    await p.click('[data-act="0"]');
    await p.locator('.po-steps [data-s]').last().click(); await saveForm(p);
    assert(/Name is still empty/.test(await p.locator('.po-say.bad').textContent()), 'an empty form is saved');
    await p.click('[data-a=back]');
    await p.click('.po-row >> nth=0');
    await (await reveal(p.locator('.po-main [data-act]').getByText('Disable', { exact: true }))).click();
    await p.click('[data-a=check]');
    assert(/0 of 4/.test(await p.locator('.po-score').textContent()) && /must stay enabled/.test(await p.locator('.po-score').textContent()), 'turning off a good rule goes unnoticed');
    await p.click('[data-a=reset]');
    assert(!await p.locator('.po-score').textContent(), 'Start over keeps the old result');
  }],
  ...[['sc200', 32, 7], ['ms700', 28, 7]].map(([c, lessons, labs]) => [`${c}.html#plan`, 'the plan holds every lesson, the labs, and two full exams', async p => {
    const d = new Date(Date.now() + 60 * 864e5);
    await p.locator('[data-k=date]').fill(d.toISOString().slice(0, 10)); await p.locator('[data-k=date]').dispatchEvent('change');
    const t = await p.locator('.pl-weeks').textContent();
    assert(await p.locator('.pl-k.learn').count() === lessons && await p.locator('.pl-k.lab').count() === labs && /Second full practice exam/.test(t) && !/PBQ/.test(t), 'the plan is incomplete');
  }]),
  ['sc200.html#desk', 'every task accepts its own answer, and the incident closes', async p => {
    await p.waitForSelector('.ds-risk .yes', { state: 'attached' }); const steps = await p.locator('.ds-st button').count(); assert(await p.locator('.ds-risk .yes').count() === 6, 'the attacker starts with less');
    for (let k = 0; k < steps; k++) {
      await p.click(`.ds-st [data-lab="${k}"]`);
      for (let i = 0, n = await p.locator('.kq-nav.now button').count(); i < n; i++) {
        await p.click(`.kq-nav.now [data-n="${i}"]`); await p.click('.ds-l [data-a=show]');
        const at = `step ${k + 1}, task ${i + 1}`, how = await p.$$eval('.ds-l>.kq-msg li', l => l.map(x => [x.textContent, x.querySelector('b').textContent]));
        if (!how.length) for (const t of await p.$$eval('.ds-l>.kq-msg span>b', l => l.map(x => x.textContent))) await p.locator('.ds-q td').getByText(t, { exact: true }).first().click();
        for (const [line, name] of how) {
          const no = line.match(/^Select incident (\d+)/)?.[1];
          if (no) {
            await p.click(`.ds-ql button:has-text("${no}:")`);
            for (const [l, key] of [['Assigned to', 'owner'], ['Status', 'status'], ['Classification', 'cls']]) { const x = line.split(`${l}: `)[1]?.replace(/(, (Status|Classification): .*|\. Save\.)$/, ''); if (x) await p.selectOption(`.ds-i [data-k=${key}]`, x); }
            await p.click('.ds-i [data-a=save]');
          } else {
            await p.locator('.ds-g').getByText(line.split(' > ')[0], { exact: true }).click(); await p.locator('.ds-el.on b').getByText(name, { exact: true }).click();
            await p.locator('.ds-c').getByText(line.split(`${name}: `)[1], { exact: true }).click();
          }
        }
        assert(await p.locator('.kq-nav.now .on.done').count(), `${at} is not done: ${await p.textContent('.ds-l>.kq-msg')}`);
      }
    }
    assert(await p.locator('.ds-st .done').count() === steps && !await p.locator('.ds-risk .yes').count() && !await p.locator('.ds-s .gap').count(), 'something is left open at the end');
  }],
  ['sc200.html#desk', 'a wrong choice is explained and changes nothing, and a reload keeps the work', async p => {
    await p.click('.ds-st [data-lab="2"]'); await p.click('.ds-g button:nth-child(2)');
    const was = await p.textContent('.ds-el.on .on span'); await p.click('.ds-c .btn:text-is("Switch off")');
    assert(/memory/.test(await p.textContent('.ds-l>.kq-msg')) && await p.textContent('.ds-el.on .on span') === was, 'switching off is not refused');
    await p.click('.ds-c .btn:text-is("Isolate device")'); await p.click('.ds-t [data-tab="0"]'); const row = p.locator('.ds-ql button', { hasText: 'Multi-stage' }); await row.click();
    await p.selectOption('.ds-i [data-k=status]', 'Resolved'); await p.click('.ds-i [data-a=save]');
    assert(/can still/.test(await p.textContent('.ds-l>.kq-msg')) && /Active/.test(await row.textContent()), 'an open attack can be resolved');
    const people = await p.textContent('.ds-el'); await p.reload(); await ready(p); await p.waitForSelector('.ds');
    assert(await p.textContent('.ds-el') === people && await p.locator('.ds-st [data-lab="2"].on').count(), 'the reload lost the incident'); await p.click('.ds-g button:nth-child(2)');
    assert(/^Isolated/.test(await p.textContent('.ds-el.on .on span')), 'the reload lost an action');
    p.on('dialog', d => d.accept()); await p.click('[data-a=new]'); assert(await p.textContent('.ds-el') !== people, 'a new incident has the same people');
  }],
  ['sc200.html#kql', 'the exercise list opens a lesson task that accepts its answer', async p => {
    await p.click('#kqset .lr-g button:nth-child(2)'); await p.waitForSelector('.kq-nav');
    await p.click('.kq [data-a=answer]'); await p.click('.kq [data-a=run]');
    assert(/^Right/.test(await p.textContent('.kq-msg')), 'the task did not accept its answer');
  }],
  ['sc200.html#kql', 'the console joins two tables, and the table list adds a column', async p => {
    await p.waitForSelector('.kq textarea');
    await p.fill('.kq textarea', 'UrlClickEvents | join kind=inner EmailEvents on NetworkMessageId | where ThreatTypes == "Phish" | count');
    await p.click('.kq [data-a=run]');
    assert((await p.textContent('.kq-out td')) === '1', 'the join gave the wrong count');
    await p.click('.kq-sch summary');
    await p.click('.kq-tl [data-t=SigninLogs]');
    await p.fill('.kq textarea', '');
    await p.click('.kq-cl [data-c=IPAddress]');
    assert(await p.inputValue('.kq textarea') === 'IPAddress', 'the column was not added');
  }],
  ['sc200.html#kql', 'the editor suggests as you type, underlines a mistake, and clears it when it is fixed', async p => {
    const T = '.kq-ed textarea', options = '.kq-sug:not([hidden]) [role=option]', first = n => p.waitForFunction(w => document.querySelector('.kq-sug:not([hidden]) [aria-selected=true] span')?.textContent === w, n, { timeout: 15000 });
    await p.waitForSelector(T); await p.fill(T, ''); await p.focus(T);
    await p.keyboard.type('DeviceP'); await first('DeviceProcessEvents'); await p.keyboard.press('Tab');
    await first('where');
    assert(/^Tab takes/.test(await p.textContent('.kq-live')), 'an open list does not say how to use it, or calls an unfinished step a mistake'); await p.keyboard.press('Enter');
    await p.waitForFunction(() => !document.querySelector('.kq-sug:not([hidden])') || document.querySelector('.kq-sug small').textContent === 'column');
    await p.keyboard.type('filen'); await first('FileName'); await p.keyboard.press('Tab'); await first('contains');
    await p.keyboard.type('has_any'); await first('has_any'); await p.locator(options).first().click();
    await p.keyboard.type('"whoami")');
    assert(await p.inputValue(T) === 'DeviceProcessEvents\n| where FileName has_any ("whoami")', `the query became ${await p.inputValue(T)}`);
    await p.keyboard.press('Escape'); await p.keyboard.type('\n| take 5');
    assert((await p.inputValue(T)).endsWith('\n| take 5'), 'Enter did not end the line');
    await p.waitForFunction(() => !document.querySelector('.kq-sug:not([hidden])'));
    await p.fill(T, 'DeviceProcessEvents\n| where Filename == "whoami.exe"');
    await p.waitForFunction(() => document.querySelector('.kq-ed pre i.e')?.textContent === 'Filename' && /Line 2.*Write FileName/.test(document.querySelector('.kq-live').textContent), null, { timeout: 15000 });
    await p.keyboard.press('Escape');
    await p.locator('.kq-ed pre i.e').evaluate(e => { const r = e.getBoundingClientRect(); document.querySelector('.kq-ed textarea').dispatchEvent(new MouseEvent('mousemove', { bubbles: true, clientX: r.x + 5, clientY: r.y + 5 })); });
    assert(/does not refer/.test(await p.textContent('.kq-etip')), 'the underline does not say what is wrong');
    await p.fill(T, 'DeviceProcessEvents\n| where FileName == "whoami.exe"');
    await p.waitForFunction(() => /^No mistakes/.test(document.querySelector('.kq-live').textContent));
    assert(!await p.locator('.kq-ed pre i.e').count(), 'the underline stays after the fix');
  }],
  ['sc200.html#kql', 'the editor never says a query is fine when the console can not run it', async p => {
    await p.waitForSelector('.kq-ed textarea'); await p.fill('.kq-ed textarea', 'print hash_sha256("a")');
    await p.waitForFunction(() => /does not have it/.test(document.querySelector('.kq-live').textContent), null, { timeout: 15000 });
  }],
  ['sc200.html#kql', 'without its engine, the editor still runs a query', async p => {
    await p.route(/vendor\/kusto/, r => r.fulfill({ contentType: 'text/javascript', body: 'throw new Error()' }));
    await p.waitForSelector('.kq-ed textarea'); await p.fill('.kq-ed textarea', 'DeviceInfo | count'); await p.click('.kq [data-a=run]');
    assert(await p.textContent('.kq-out td') === '102', 'the query did not run');
  }],
  ...[['1-2c', '.l12c:has(textarea)', 'SigninLogs\n| where TimeGenerated {TimeRange}\n| where Locaton == "US"', 'Locaton', 'Location'], ['1-4a', '.l14a', 'DeviceProcessEvents\n| where Filename == "a"', 'Filename', 'FileName']].map(([id, box, q, bad, good]) => [`sc200.html#obj-${id}`, 'the query box in the lesson underlines only the mistake', async p => {
    await p.locator(`${box} textarea`).fill(q);
    await p.waitForFunction(([b, w, g]) => { const f = document.querySelector(b), e = f.querySelectorAll('.kq-ed pre i.e'); return e.length === 1 && e[0].textContent === w && f.querySelector('.kq-live').textContent.includes(g); }, [box, bad, good], { timeout: 15000 });
  }]),
  ['obj-3-4', 'every tutor starter gets an answer, and free text is off', async p => {
    await p.click('.tu-fab');
    assert(!(await p.locator('.tu-f').isVisible()), 'free-text box is visible on the site');
    const chips = p.locator('.tu-chips .chip');
    for (let i = 0; i < await chips.count(); i++) {
      await chips.nth(i).click();
      await p.waitForFunction(n => { const m = document.querySelectorAll('.tu-m.assistant'); return m.length === n && /Stubbed: .*Objective 3\.4/s.test(m[n - 1].textContent); }, i + 1);
    }
  }, TUTOR],
  ['exam', 'the tutor is hidden during an exam', async p => {
    assert(!(await p.locator('.tu-fab').isVisible()), 'tutor button shows on the exam page');
  }, TUTOR],
  ['obj-1-1', 'with no endpoint, the tutor is hidden everywhere', async p => {
    assert(!(await p.locator('.tu-fab').isVisible()), 'tutor button shows');
    await p.click('.tabs [data-t=quiz]');
    await answer(p, false);
    assert(!(await p.locator('.fbk [data-a=why]').isVisible()), '"Ask the tutor why" shows');
    assert(await p.locator('.themebtn').count() === 1, 'site features went away with the tutor');
    await p.goto(new URL('/pages/az900.html', p.url()).href);
    await p.waitForFunction(() => !document.querySelector('.ai-explain-btn'));
  }],
  ['netlab', 'a ping crosses the office network, and the analyzer opens, filters and follows its packets', async p => {
    await p.waitForSelector('.nl-d'); assert(/Received = 4/.test(await run(p, '.nl-dev', 'ping srv1')), 'PC1 cannot ping the server by name');
    assert(await p.evaluate(() => document.querySelector('.nl-net').getBoundingClientRect().bottom <= innerHeight), 'the lab does not fit on the screen');
    await p.click('.nl-side [data-t=pk]'); await p.selectOption('.nl-pk select', { label: 'SW1 to R1' }); await p.fill('.pa-f input', 'icmp && vlan.id == 20');
    assert(await p.locator('.pa-r[data-no]').count() === 8, 'four pings and their replies should be in VLAN 20');
    await p.locator('.pa-r[data-no]').first().click(); await p.locator('.pa-t button', { hasText: 'Time to Live: 127' }).click();
    assert(await p.textContent('.pa-b u.on') === '7f', 'the bytes of the chosen field are not marked'); await p.click('[data-a=by]');
    assert(await p.inputValue('.pa-f input') === 'ip.ttl == 127', 'Filter by this writes another filter');
    const open = () => p.locator('.pa-o').isVisible(); await p.click('[data-a=close]'); assert(!await open() && !await p.locator('.pa-r.on').count(), 'a packet does not close'); await p.locator('.pa-r[data-no]').first().click(); await p.keyboard.press('Escape'); assert(!await open(), 'Escape does not close the packet');
    await p.locator('.pa-r[data-no]').first().click(); await p.locator('.pa-r[data-no]').first().click(); assert(!await open(), 'a second click does not close the packet'); await p.locator('.pa-r[data-no]').first().click();
    await p.click('[data-v=path]'); assert(await p.locator('.pa-p:visible tbody tr').count() === 4, 'the packet should be followed over four cables');
    await p.fill('.pa-f input', 'ip.addr = 1'); assert(await p.locator('.pa-h.bad').count() && await p.locator('.pa-r[data-no]').count(), 'a wrong filter is not explained, or empties the list');
  }],
  ['netlab', 'a new PC gets an address, a broken trunk is explained, and removing can be undone', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-add=pc]'); await p.click('[data-a=cable]'); await p.click('.nl-d[data-d=PC3]'); await p.click('.nl-d[data-d=SW1]');
    await p.waitForFunction(() => /192\.168\.10\.102/.test(document.querySelector('.nl-d[data-d=PC3]').textContent));
    await p.click('.nl-d[data-d=SW1]'); for (const c of ['enable', 'conf t', 'int gi1/0/12', 'switchport trunk allowed vlan remove 20', 'end']) await run(p, '.nl-dev', c);
    await p.click('.nl-d[data-d=PC3]'); assert(/Lost = 1/.test(await run(p, '.nl-dev', 'ping -n 1 192.168.20.10')), 'the ping passes a trunk that does not allow its VLAN');
    await p.click('[data-a=why]'); assert(/SW1: Gi1\/0\/12 is a trunk that does not allow VLAN 20/.test(await p.textContent('.nl-say')), 'the reason is missing');
    await p.click('[data-a=remove]'); assert(!await p.locator('.nl-d[data-d=PC3]').count(), 'PC3 is still there'); await p.click('[data-a=undo]'); assert(await p.locator('.nl-d[data-d=PC3]').count(), 'PC3 is not back');
    await p.reload(); await p.waitForSelector('.nl-d[data-d=PC3]');
  }],
  ['netlab', 'a network built from nothing works after its settings are typed in', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-p=nets]'); await p.click('[data-s=empty]'); assert(!await p.locator('.nl-d').count(), 'the network is not empty');
    await p.click('[data-add=pc]'); await p.click('[data-add=server]'); await p.click('[data-a=cable]'); await p.click('.nl-d[data-d=PC1]'); await p.click('.nl-d[data-d=SRV1]');
    for (const [d, ip] of [['PC1', '10.0.0.1'], ['SRV1', '10.0.0.2']]) {
      await p.click(`.nl-d[data-d=${d}]`); await p.click('.nl-side [data-t=set]'); await p.check('input[value=static]'); await p.fill('[data-k=ip]', ip); await p.fill('[data-k=mask]', '255.0.255.0'); await p.click('.nl-go .btn');
      assert(/not a subnet mask/.test(await p.textContent('.nl-go span')), 'a wrong mask is accepted'); await p.fill('[data-k=mask]', '255.255.255.0'); await p.click('.nl-go .btn');
    }
    await p.click('.nl-d[data-d=PC1]'); await p.click('.nl-side [data-t=console]'); assert(/Welcome to SRV1/.test(await run(p, '.nl-dev', 'curl http://10.0.0.2')), 'the page of the web server does not load');
  }],
  ['netlab', 'an office gets its internet line by hand: cable, address, route and NAT, and the analyzer shows the translation', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-add=internet]'); assert(await p.locator('[data-add=internet]').isDisabled(), 'a second internet can be added');
    await p.click('[data-a=cable]'); await p.click('.nl-d[data-d=R1]'); await p.click('.nl-d[data-d=Internet]'); await p.click('.nl-d[data-d=Internet]');
    const cmds = (await p.textContent('.nl-in pre')).split('\n'); await p.click('.nl-d[data-d=R1]');
    for (const c of [...cmds.slice(0, -1), 'interface gi0/0.20', 'ip nat inside', 'end']) assert(!/% /.test(await run(p, '.nl-dev', c)), `the router refuses "${c}"`);
    await p.click('.nl-d[data-d=PC1]'); assert(/Example website/.test(await run(p, '.nl-dev', 'curl http://www.example.com')), 'the page of the internet does not open');
    await p.click('.nl-side [data-t=pk]'); await p.selectOption('.nl-pk select', { label: 'R1 to Internet' }); await p.fill('.pa-f input', 'tcp.flags.syn == 1 && tcp.dstport == 80'); await p.locator('.pa-r[data-no]').first().click();
    assert(/^203\.0\.113\.2:/.test(await p.locator('.pa-p .here td[data-k="From address"].ch').textContent()), 'the public address is not marked as changed');
    await p.click('.nl-d[data-d=R1]'); assert(/tcp +203\.0\.113\.2:\d+ +192\.168\.10\.100:\d+ +198\.51\.100\.80:80/.test(await run(p, '.nl-dev', 'show ip nat translations')), 'the NAT table is empty');
  }],
  ['netlab', 'every broken network is repaired by its own steps, looks different the next time, and the network of the reader comes back', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-add=pc]'); const { MISSIONS, breakNet } = await import(pathToFileURL(path.join(ROOT, 'js/netlab/missions.js')));
    for (const m of MISSIONS) {
      if (!await p.locator(`[data-lab=${m.id}]`).count()) await p.click('.nl-kinds .on + button'); if (!await p.locator(`[data-lab=${m.id}].on`).count()) await p.click(`[data-lab=${m.id}]`); await p.click('[data-f=check]'); assert(/^Not (fixed|finished) yet/.test(await p.textContent('.nl-fix .kq-msg')), `${m.id}: it is not broken`); await p.click('[data-f=shut]');
      const seed = () => p.getAttribute('.nl-fix', 'data-seed'), was = await seed();
      for (const [k, ...c] of breakNet(m.id, was).how) {
        if (c[0].plan) { await p.click('.nl-side [data-t=plan]'); for (const [i, r] of c[0].plan.entries()) { await p.fill(`[data-k=net${i}]`, r.net); await p.selectOption(`[data-k=prefix${i}]`, String(r.prefix)); if (!c[0].rows[i].link) await p.fill(`[data-k=gw${i}]`, r.gw); } await p.click('.nl-plan .btn'); assert(await p.locator('.nl-ps.ok').count(), `${m.id}: ${await p.textContent('.nl-ps')}`); continue; }
        await p.click(`.nl-d[data-d=${k}]`); await p.click(`.nl-side [data-t=${c[0].say ? 'set' : 'console'}]`);
        if (!c[0].say) { for (const x of c) await run(p, '.nl-dev', x); continue; }
        if (c[0].view) await p.click(`.wf [data-v=${c[0].view}]`); const box = f => p.locator(`.nl-dev [data-k="${f}"]`), put = async (f, val) => (await box(f).evaluate(e => e.tagName) === 'SELECT' ? box(f).selectOption(String(val)) : box(f).fill(String(val)));
        if (c[0].tick === 'dhcp') await p.check('[data-s=dhcp]'); for (const [f, val] of Object.entries(c[0].set || {})) await put(f, val);
        if (c[0].tick) await p.check(`[data-s=${c[0].tick}]`); await p.click('.nl-go .btn');
      }
      await p.click('[data-f=check]'); assert(/^(Fixed|It works)/.test(await p.textContent('.nl-fix .kq-msg')), `${m.id}: ${await p.textContent('.nl-fix .kq-msg')}`);
      await p.click('[data-f=again]'); assert(await seed() === was, `${m.id}: Start over changes the network`);
      await p.click('[data-f=new]'); assert((await seed()).split('-')[0] !== was.split('-')[0], `${m.id}: it has the same layout again`);
    }
    let n = 0; for (const k of [2, 3, 4, 5, 6]) { await p.click(`.nl-kinds button:nth-child(${k})`); n += await p.locator('.nl-labs .done').count(); } assert(n === MISSIONS.length, 'the repairs are not marked'); await p.click('[data-f=leave]'); assert(await p.locator('.nl-d[data-d=PC3]').count(), 'the own network is lost');
  }],
  ['netlab', 'the first labs move on by themselves, open their network, and a cable opens its packets', async p => {
    await p.waitForSelector('.nl-d'); const now = () => p.textContent('.nl-labs .on'); assert(/^Lab 1Ping/.test(await now()), 'the first lab is not marked'); await run(p, '.nl-dev', 'ping srv1');
    await p.waitForFunction(() => /^Lab 2/.test(document.querySelector('.nl-labs .on').textContent)); assert(await p.locator('.nl-labs .done').count() === 1, 'the first lab is not done'); await p.click('[data-lab=m0]'); assert(/^Lab 1/.test(await now()), 'the labs do not go back'); await p.click('[data-lab=m5]'); await p.click('[data-p=fit]'); assert(await p.locator('.nl-d[data-d=FW1]').count(), 'the network of a lab does not open');
    await p.click('[data-p=nets]'); assert(await p.locator('[data-for=nets]').isVisible(), 'the networks do not open'); await p.keyboard.press('Escape'); assert(!await p.locator('[data-for=nets]').isVisible(), 'Escape does not close the networks');
    await p.locator('[data-c]').first().press('Enter'); assert(await p.locator('.nl-pk').isVisible() && !await p.locator('.nl-dev').isVisible(), 'a cable does not open its packets');
    await p.click('.nl-side [data-t=set]'); assert(await p.locator('.nl-ends').isVisible(), 'the ports of the cable are missing'); await p.click('.nl-d[data-d=R1]'); assert(/Interface/.test(await p.textContent('.nl-dev')), 'the ports of R1 are missing');
  }],
  ['netlab', 'a firewall: a rule without ping stops a ping and says why, the order changes, a wrong address is refused, and its console agrees', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-p=nets]'); await p.click('[data-s=guarded]'); const ping = async () => { await p.click('.nl-d[data-d=PC1]'); await run(p, '.nl-dev', 'cls'); return /Received = 1/.test(await run(p, '.nl-dev', 'ping -n 1 srv2')); }; assert(await ping(), 'PC1 cannot ping the web server');
    await p.click('.nl-d[data-d=FW1]'); await p.click('.nl-side [data-t=set]'); await p.click('.fw-e >> nth=1'); await p.fill('[data-k=src]', '10.0.0.300'); await p.uncheck('[data-k="s:PING"]'); await p.click('.nl-go .pri'); assert(/is no address/.test(await p.textContent('.nl-go span')), 'a wrong address is accepted');
    await p.fill('[data-k=src]', '192.168.10.0/24'); await p.click('.nl-go .pri'); await p.click('.nl-side [data-t=console]'); assert(!await ping(), 'the ping passes without a rule'); await p.click('[data-a=why]'); assert(/FW1: no policy allows it \(port2 to port3, ping\)/.test(await p.textContent('.nl-say')), 'the reason is missing');
    await p.click('.nl-d[data-d=FW1]'); await p.click('.nl-side [data-t=set]'); await p.click('[data-up="1"]'); await p.click('.nl-side [data-t=console]'); const t = await run(p, '.nl-dev', 'show firewall policy'); assert(t.indexOf('edit 2') < t.indexOf('edit 1') && /set srcaddr "192\.168\.10\.0\/24"/.test(t), 'the console shows other rules than the form');
    await p.click('.nl-side [data-t=set]'); for (const [v, n] of [['ports', 4], ['vips', 1], ['routes', 3]]) { await p.click(`.fw-v [data-v=${v}]`); assert(await p.locator('.fw tbody tr').count() === n, `${v}: wrong rows`); await p.locator('.fw-e').first().click(); await p.click('.nl-go .pri'); assert(await p.locator('.fw tbody tr').count() === n, `${v}: an unchanged entry cannot be saved`); }
  }],
  ['netlab', 'Wi-Fi: a laptop that is dragged loses signal and changes its access point, the settings say why it is offline, and its frames can be opened', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-p=nets]'); await p.click('[data-s=roam]'); const on = () => p.evaluate(() => [...document.querySelectorAll('.nl-c.air')].map(c => c.getAttribute('aria-label')).find(t => t.includes('LAP1')) || ''), was = await on(), dbm = t => +t.match(/-\d+/)[0]; assert(/LAP1 to AP\d, -\d+ dBm/.test(was), 'the signal is not on the drawing');
    const far = was.match(/AP\d/)[0] === 'AP1' ? 'AP2' : 'AP1', mid = k => p.locator(`.nl-d[data-d=${k}]`).evaluate(e => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }), [x, y] = await mid('LAP1'), [gx, ay] = await mid(far), fx = x + (gx - x) * .68, fy = ay + (y - ay) * .5; /* clear of the other laptop */ await p.mouse.move(x, y); await p.mouse.down(); await p.mouse.move((x + gx) / 2, y, { steps: 4 }); assert(dbm(await on()) < dbm(was), 'the signal does not fall on the way'); await p.mouse.move(fx, fy, { steps: 4 }); await p.mouse.up(); assert((await on()).includes(far), 'the laptop stays with the access point that is far away');
    await p.click('.nl-d[data-d=LAP1]'); assert(/Received = 4/.test(await run(p, '.nl-dev', 'ping srv1')), 'the laptop does not reach the server'); assert(/Signal +: \d+%/.test(await run(p, '.nl-dev', 'netsh wlan show interfaces')), 'netsh shows no signal');
    await p.click('.nl-side [data-t=set]'); await p.fill('[data-k=wpass]', 'not-this-one'); await p.click('.nl-go .btn'); assert(/Not connected: the password/.test(await p.textContent('.wf-now')) && /still not connected/.test(await p.textContent('.nl-go span')), 'a wrong password is not explained');
    await p.click('[data-v=range]'); assert(await p.locator('.wf-ch path').count() === 4, 'the picture of the channels lacks a radio'); await p.click('.nl-d[data-d=AP1]'); assert(await p.locator('.nl-ring ellipse').count() === 2 && await p.locator('.nl-side [data-t=console]').isDisabled(), 'the range of an access point is missing'); await p.click('[data-v=radios]'); await p.uncheck('[data-k="on5"]'); await p.click('.nl-go .btn'); assert(await p.locator('.nl-ring ellipse').count() === 1, 'the radio stays on');
    await p.click('[data-v=nets]'); await p.fill('[data-k=pass0]', 'short'); await p.click('.nl-go .btn'); assert(/8 to 63/.test(await p.textContent('.nl-go span')), 'a short password is accepted'); await p.click('.nl-side [data-t=pk]'); await p.selectOption('.nl-pk select', { label: 'LAP2 to ' + (await p.locator('.nl-c.air').first().getAttribute('aria-label')).match(/AP\d/)[0] + ' (Wi-Fi)' });
  }],
  ['netlab', 'an address plan: mistakes are named, the routers take over a plan that fits, and the tab leaves with the lab', async p => {
    await p.click('.nl-kinds button:nth-child(6)'); await p.click('[data-lab=p2]'); const say = () => p.textContent('.nl-ps'); assert(await p.evaluate(async () => { const fr = () => new Promise(r => requestAnimationFrame(r)); document.querySelector('.nl-side [data-t=plan]').click(); const f = document.querySelector('[data-k=net0]'); f.focus(); await fr(); await fr(); return document.activeElement === f; }), 'a field loses the cursor when the tab has just opened'); await p.click('.nl-plan .btn'); assert(/is missing/.test(await say()) && await p.locator('.nl-plan .bad').count(), 'an empty plan is accepted');
    const { breakNet } = await import(pathToFileURL(path.join(ROOT, 'js/netlab/missions.js'))), { plan } = breakNet('p2', await p.getAttribute('.nl-fix', 'data-seed')), fill = async l => { for (const [i, r] of l.entries()) { await p.fill(`[data-k=net${i}]`, r.net); await p.selectOption(`[data-k=prefix${i}]`, String(r.prefix)); await p.fill(`[data-k=gw${i}]`, r.gw); } await p.click('.nl-plan .btn'); };
    await fill([plan.sol[0], plan.sol[0]]); assert(/overlaps/.test(await say()), 'two networks with the same addresses are accepted'); await fill(plan.sol); assert(/fits/.test(await say()) && /1 address|[2-9] addresses/.test(await p.textContent('.nl-d[data-d=R1]')), 'the router does not get its addresses');
    await p.click('.nl-d[data-d=PC1]'); assert(await p.isVisible('.nl-dev [data-k=ip]'), 'a computer does not open its settings'); await p.click('.nl-side [data-t=plan]'); assert(await p.inputValue('[data-k=net0]') === plan.sol[0].net, 'the plan is forgotten'); await p.click('.nl-kinds button:nth-child(1)'); assert(!await p.isVisible('.nl-side [data-t=plan]'), 'the plan stays without its lab');
  }],
  ['netlab', 'a network can be saved, opened and deleted, a random one differs, and the drawing can be resized or hidden', async p => {
    await p.waitForSelector('.nl-d'); await p.click('[data-add=pc]'); await p.click('[data-p=nets]'); await p.fill('.nl-save input', 'Mine <b>'); await p.click('.nl-save .btn');
    const look = () => p.textContent('.nl-map'), seen = new Set(); for (let i = 0; i < 4; i++) { if (i) await p.click('[data-p=nets]'); await p.click('[data-s=random]'); seen.add(await look()); } assert(seen.size > 1, 'the random network is always the same');
    await p.reload(); await p.waitForSelector('.nl-d'); await p.click('[data-p=nets]'); assert(await p.textContent('.nl-mine b') === 'Mine <b>', 'the saved network is gone'); await p.click('[data-own="0"]'); assert(await p.locator('.nl-d[data-d=PC3]').count(), 'the saved network does not open');
    await p.click('[data-p=nets]'); await p.click('[data-del="0"]'); assert(!await p.locator('[data-own]').count(), 'the saved network is not deleted'); await p.keyboard.press('Escape');
    const w = () => p.evaluate(() => document.querySelector('.nl-left').offsetWidth), was = await w(); await p.focus('.nl-grip'); await p.keyboard.press('ArrowRight'); assert(await w() > was, 'the drawing does not grow'); await p.click('[data-a=wide]'); assert(!await w(), 'Full width keeps the drawing'); await p.click('[data-a=wide]'); assert(await w() > was, 'the drawing does not come back');
  }],
  ['netlab', 'nothing moves while the tab changes, with motion on', async p => {
    await p.waitForSelector('.nl-d'); const parts = ['.nl-t .seg', '[data-t=console]', '[data-t=set]', '[data-t=pk]', '.nl-map', '.nl-side', '.nl-d[data-d=PC1]', '.nl-leg'];
    const moved = act => p.evaluate(async ([list, sel]) => { const box = () => list.map(q => { const r = document.querySelector(q).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round).join(); }), was = box(), out = new Set(); document.querySelector(sel).click(); for (const t0 = performance.now(); performance.now() - t0 < 500;) { await new Promise(requestAnimationFrame); box().forEach((b, i) => { if (b !== was[i]) out.add(list[i]); }); } return [...out].join(' '); }, [parts, act]);
    for (const t of ['pk', 'set', 'console', 'pk']) { const m = await moved(`.nl-side [data-t=${t}]`); assert(!m, `${m} moves on the way to ${t}`); } const m = await moved('.pa-r[data-no]'); assert(!m, `${m} moves when a packet opens`);
  }, MOTION],
  ['secplus.html#packets', 'hands-on practice has no amber bars', async p => { await p.waitForSelector('.cs .kq-task'); assert(!await p.locator('.turn').count(), 'the packet lab has an amber bar'); await p.goto(new URL('/netplus.html#subnet', p.url()).href); await p.waitForSelector('.one-t>.on'); assert(!await p.locator('.turn').count(), 'the subnetting page has an amber bar'); }],
  ['secplus.html#packets', 'every capture: a wrong packet gets a reason, the shown answers are accepted, and the next capture opens', async p => {
    await p.waitForSelector('.pa-r[data-no]'); const msg = () => p.textContent('.cs>.kq-msg'), n = await p.locator('.cs-labs .lr-r button').count();
    await p.locator('.pa-r[data-no]').first().click(); await p.click('[data-a=check]'); assert(/does not prove it/.test(await msg()), 'a wrong packet is accepted');
    for (let i = 0; i < n * 3; i++) {
      await p.click('.cs [data-a=show]'); const pick = await p.locator('.cs-o>.tc-o.on button').count();
      if (pick) await p.locator('.cs-o>.tc-o.on button').getByText(await p.textContent('.cs>.kq-msg span b'), { exact: true }).click(); else await p.click('.cs [data-a=check]');
      assert(/^Right/.test(await msg()), `capture ${Math.floor(i / 3) + 1}, question ${i % 3 + 1}: ${await msg()}`); if (i < n * 3 - 1) await p.click('.cs [data-a=next]');
    }
    assert(await p.locator('.cs-labs .done').count() === n, 'the captures are not marked as done');
  }],
  ['secplus.html#firewall', 'every firewall log lab: a wrong line gets a reason, the shown answers are accepted, and the next lab opens', async p => {
    await p.waitForSelector('.fl-l .fl-r'); const msg = () => p.textContent('.cs>.kq-msg'), n = await p.locator('.cs-labs button').count(), act = a => p.click(`.cs [data-a=${a}]`);
    await p.fill('.pa-f input', 'srcintf=port2'); await p.locator('.fl-l .fl-r').first().click(); await act('check'); assert(/not the one/.test(await msg()), 'a wrong line is accepted');
    for (let i = 0; i < n * 2; i++) {
      if (i % 2) { await act('check'); assert(/^Unwanted/.test(await msg()), `lab ${(i + 1) / 2}: the old rules pass: ${await msg()}`); }
      await act('show'); await act('check'); assert(/^Right/.test(await msg()), `lab ${Math.floor(i / 2) + 1}, step ${i % 2 + 1}: ${await msg()}`); if (i < n * 2 - 1) await act('check');
    }
    assert(await p.locator('.cs-labs .done').count() === n, 'the labs are not marked as done');
  }],
  ['secplus.html#firewall', 'a rule written by hand: too low in the list, then too wide, then right; the work stays, and Start over draws a new log', async p => {
    await p.waitForSelector('.fl-l .fl-r'); await p.click('[data-lab=beacon]'); const msg = () => p.textContent('.cs>.kq-msg'), rule = '.fl-rules', test = () => p.click('.cs [data-a=check]');
    await p.selectOption('.pa-f select', 'dstip'); await p.locator('.fl-l [data-v^="198.51.100."]').click(); await p.locator('.fl-l .fl-r').nth(3).click(); await test(); assert(/^Right.*beacon/.test(await msg()), await msg());
    const c2 = await p.locator('.fl-l .fl-r span:nth-child(3)').first().textContent(); await test(); await p.click(`${rule} [data-o=""]`);
    await p.selectOption(`${rule} [data-k=act]`, 'deny'); await p.fill(`${rule} [data-k=dst]`, 'nowhere'); await p.check(`${rule} [data-k="s:ALL"]`); await p.click(`${rule} .pri`); assert(/is no address/.test(await p.textContent(`${rule} .nl-go`)), 'a wrong address is accepted');
    await p.fill(`${rule} [data-k=dst]`, c2); await p.click(`${rule} .pri`); await test(); assert(/stands further down/.test(await msg()), await msg());
    await p.click(`${rule} [data-up="2"]`); await p.click(`${rule} [data-up="1"]`); await test(); assert(/^Right/.test(await msg()), await msg());
    await p.locator(`${rule} .fw-e`).first().click(); await p.fill(`${rule} [data-k=dst]`, 'all'); await p.click(`${rule} .pri`); await test(); assert(/^Needed traffic is blocked/.test(await msg()), await msg());
    await p.click('[data-lab=guests]'); await p.click('[data-lab=beacon]'); assert(await p.locator(`${rule} .fw-e`).count() === 3, 'the rules are gone after a visit to another lab');
    await p.click('.cs [data-a=reset]'); assert(await p.locator(`${rule} .fw-e`).count() === 2 && !await p.locator('[data-lab=beacon].done').count(), 'Start over keeps the old rules');
  }],
  ...[[1440, 780], [1366, 650], [390, 844]].map(([width, height]) => ['secplus.html#firewall', `nothing moves while the log, the rules and the answers change, ${width} px wide, with motion on`, async p => {
    await p.setViewportSize({ width, height }); await p.waitForSelector('.fl-l .fl-r'); const stay = '.cs-labs button,.cs,.cs>*,.cs-st button,.cs .kq-bar .btn,.cs-pa,.pa,.fl-v,.fl-v button';
    for (const press of ['.fl-v button', '.fl .cs :is([data-a=show],[data-a=check],[data-n])']) { const bad = await switchOver(p, press, stay); assert(!bad.length, `${press}: ${bad.slice(0, 4).join('; ')}`); }
    await p.click('[data-n="1"]'); for (const b of ['.fl-rules .fw-e', '.fl-rules [data-b=back]', '.fl-rules .btn[data-o=""]']) { const [was, now] = [await p.locator('.pa').boundingBox(), (await p.locator(b).first().click(), await p.locator('.pa').boundingBox())]; assert(was.height === now.height, `${b} changes the height`); }
    if (width > 1000) assert(await p.evaluate(() => { const e = document.querySelector('.fl-rules'); return e.scrollHeight <= e.clientHeight; }), 'the form of a rule does not fit');
  }, MOTION]),
  ['netlab', 'a hint, the repair and the answer open over the drawing, and nothing moves, with motion on', async p => {
    await p.click('.nl-kinds button:nth-child(2)'); await p.waitForTimeout(400);
    const bad = await switchOver(p, '.nl-fix :is([data-f=hint],[data-f=how],[data-f=check])', '.nl-fix .btn,.nl-fix,.nl-tools,.nl-net,.nl-map,.nl-t,.nl-side'); assert(!bad.length, bad.slice(0, 4).join('; '));
    await p.click('.nl-fix [data-f=how]'); const to = p.locator('.nl-fix [data-go]').first(), k = await to.getAttribute('data-go'); await to.click(); assert(await p.locator(`.nl-d.on[data-d=${k}]`).count(), 'the name of the device does not open it');
    await p.click('.nl-fix [data-f=shut]'); assert(!await p.isVisible('.nl-fix .kq-msg'), 'the answer does not close');
  }, MOTION],
  ['netlab', 'packets travel over the drawing and join the list when they arrive', async p => {
    await p.waitForSelector('.nl-d'); await p.click('.nl-side [data-t=pk]'); await p.click('.nl-pk [data-a=clear]'); await p.click('.nl-side [data-t=console]'); await p.fill('.nl-dev .term input', 'ping -n 1 192.168.20.10'); await p.press('.nl-dev .term input', 'Enter');
    await p.waitForSelector('.nl-dot'); await p.waitForFunction(() => !document.querySelector('.nl-dot') && document.querySelectorAll('.pa-r.icmp').length === 2);
  }, MOTION],
  ['lab', 'all four consoles answer, and a switch change reaches the PC', async p => {
    assert(/Reply from 10\.10\.10\.10/.test(await run(p, '#console', 'ping 10.10.10.10')), 'PC1 cannot ping the server');
    await p.click('#console [data-d=LNX1]');
    assert(/10\.10\.20\./.test(await run(p, '#console', 'ip -br a')), 'Linux console did not answer');
    await p.click('#console [data-d=R1]');
    assert(/ospf|connected|10\.10\./i.test(await run(p, '#console', 'show ip route')), 'router did not answer');
    await p.click('#console [data-d=SW1]');
    for (const c of ['enable', 'configure terminal', 'interface gi1/0/7', 'shutdown', 'end']) await run(p, '#console', c);
    assert(/disabled/.test(await run(p, '#console', 'show interfaces status')), 'port did not shut down');
    await p.click('#console [data-d=PC1]');
    await run(p, '#console', 'cls');
    assert(!/Reply from 10\.10\.10\.10/.test(await run(p, '#console', 'ping 10.10.10.10')), 'PC1 still reaches the server through a shut port');
  }],
  ['lab', 'a fault scenario loads with a brief and a hint', async p => {
    await p.click('#scn [data-lab=dns]');
    assert(/Fault still present/.test(await p.textContent('#brief')), 'fault not present');
    await p.click('#brief [data-h="1"]');
    assert(await p.locator('#brief .task.tip.on').count() === 1, 'hint not shown');
  }],
  ['ports', 'the drill accepts an answer and records accuracy', async p => {
    const opt = p.locator('#drill button').first();
    if (await p.locator('#drill input').count()) { await p.fill('#drill input', '443'); await p.keyboard.press('Enter'); } else await opt.click();
    await p.waitForFunction(() => Object.keys(JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}').drill || {}).length > 0);
  }],
  ['cards', 'choosing a deck deals its cards', async p => {
    await p.locator('#deck').selectOption('5-1');
    assert(/Card 1 of/.test(await p.textContent('#fcw')), 'deck did not deal');
  }],
  ['subnet', 'the calculator recomputes', async p => {
    const calc = p.locator('[data-w=calc]');
    await (await reveal(calc.locator('input').first())).fill('172.16.5.200');
    await p.waitForTimeout(150);
    assert(/172\.16\./.test(await calc.textContent()), 'calculator did not use the new address');
  }],
  ['pbq', 'every PBQ opens and grades without errors', async p => {
    const n = await p.locator('.pbq-card').count();
    assert(n >= 23, `only ${n} PBQs listed`);
    for (let i = 0; i < n; i++) {
      await p.click(`.pbq-card >> nth=${i}`);
      const check = p.locator('.pbq-host [data-a=check]').first();
      await check.waitFor();
      await check.click();
      await p.click('[data-a=back]');
      await p.waitForSelector('.pbq-card', { state: 'attached' });
    }
  }],
  ...['pbq', 'secplus.html#pbq'].flatMap(route => [
    [route, 'exam-day mode: no help, work is kept, Reset clears one question, and the result is saved', async p => {
      p.on('dialog', d => d.accept());
      const key = route === 'pbq' ? 'netplus' : 'secplus', total = key === 'netplus' ? 6 : 5, next = '.xd .ex-foot [data-a=next]', pos = () => p.textContent('.xd .ex-pos');
      const PBQS = await p.evaluate(async k => (await (await import('/certs/index.js')).CERTS.find(c => c.key === k).pbqs()).map(q => ({ title: q.title, type: q.type, rows: q.rows })), key);
      const all = s => p.$$eval(`.xd .xd-q ${s}`, l => l.map(e => e.value)), fill = async () => { for (const [i, e] of (await p.$$('.xd .xd-q select[data-key],.xd .xd-q input[data-key]')).entries()) await e.evaluate((x, i) => { x.value = x.matches('input') ? 'x' : String(i % (x.options.length - 1)); x.dispatchEvent(new Event('change')); }, i); };
      await p.click('[data-a=day]'); await p.click(next);
      assert(await pos() === `Question 1 of ${total}`, 'the set does not have the size of the exam');
      let first = -1, second = -1, sims = 0;
      for (let i = 0; i < total; i++) {
        assert(!await p.locator('.xd [data-a=check], .xd .pbq-fix').count() && !await p.locator('.xd .xd-q [data-v=fb]').isVisible().catch(() => false), 'there is help');
        assert(await p.locator('.xd .xd-q [data-a=reset]').count() === 1, 'there is no Reset All Answers');
        if (await p.locator('.xd .sim').count()) sims++; else if (first < 0) { first = i; await fill(); } else if (second < 0) { second = i; await fill(); }
        await p.click(next);
      }
      assert(sims === (key === 'netplus' ? 2 : 1), `${sims} simulations`);
      assert(await p.locator('.xd .xd-l .no').count() === total - 2, 'the review does not know what is answered');
      await p.click(`.xd [data-go="${first}"]`);
      assert((await all('[data-key]:not(button)')).every(v => v), 'the answers are gone on the way back');
      await p.evaluate(() => document.querySelector('.xd .xd-q [data-a=reset]').click());
      assert((await all('[data-key]:not(button)')).every(v => !v), 'Reset leaves answers');
      while (!/^Review/.test(await pos())) await p.click(next);
      assert(await p.locator('.xd .xd-l .no').count() === total - 1, 'Reset clears more or less than its own question');
      await p.click(next);
      const title = await p.textContent(`.xd .xd-l>div:nth-child(${second + 1}) b`), q = PBQS.find(x => x.title === title), cells = q.rows.flatMap(r => r.cells || []).filter(c => c.fixed == null);
      assert((await p.textContent(`.xd .xd-l>div:nth-child(${second + 1}) span`)).includes(`of ${cells.length} part`), 'the result counts other parts');
      await p.click(`.xd [data-go="${second}"]`); assert(await p.locator('.xd .pbq-fix').count() === 1, 'the answers do not show after the end');
      await p.click('.xd [data-a=prev]'); await p.click('.xd [data-a=prev]');
      assert(!await p.locator('.xd').count() && /Last time/.test(await p.textContent('.xd-row')), 'the list does not show the result');
      const s = await saved(p), mine = key === 'netplus' ? s : s.courses[key];
      assert(mine.pbqDay.runs === 1 && Object.keys(mine.pbq).length === 1, 'the result is not saved, or an untouched question counts as an attempt');
    }],
    [route, 'exam-day mode: a question solved in full scores 100%, and the clock ends the work', async p => {
      const key = route === 'pbq' ? 'netplus' : 'secplus', q = await p.evaluate(async k => { const q = (await (await import('/certs/index.js')).CERTS.find(c => c.key === k).pbqs()).find(q => q.type === 'grid' && !q.dnd); return { id: q.id, mins: q.mins, rows: q.rows }; }, key);
      await p.click(`.pbq-card[data-id="${q.id}"]`); await p.click('.one-h [data-a=day]'); await p.click('.xd [data-a=next]');
      for (const [r, row] of q.rows.entries()) for (const [k, c] of (row.cells || []).entries()) {
        if (c.opts) await p.selectOption(`.xd [data-key="${r}-${k}"]`, String(c.a)); else if (c.input) await p.fill(`.xd [data-key="${r}-${k}"]`, c.a[0]);
      }
      await p.evaluate(m => { const now = Date.now; Date.now = () => now() + m * 60000 - 10000; }, q.mins);
      await p.waitForSelector('.xd .ex-time.low');
      await p.evaluate(() => { const now = Date.now; Date.now = () => now() + 10000; });
      await p.waitForSelector('.xd[data-screen=result]');
      assert(/^100%/.test(await p.textContent('.xd h2')) && /time ran out/.test(await p.textContent('.xd')), 'the work is not graded when the time is up');
    }],
    [route, 'exam-day mode: nothing around the question moves, and the page below stays as it was', async p => {
      const bad = await p.evaluate(async () => {
        const out = new Set(), rect = s => [...document.querySelectorAll(s)].map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(n => Math.round(n * 2) / 2).join(); }).join('|');
        const watch = async (sel, name, ms) => { const was = rect(sel); for (const t0 = performance.now(); performance.now() - t0 < ms;) { await new Promise(requestAnimationFrame); if (rect(sel) !== was) out.add(name); } };
        const PAGE = '.side,.top,.top>*,.view *', FRAME = '.xd .ex-top>*,.xd .xd-b,.xd .ex-foot>*';
        document.querySelector('.view [data-a=day]').click(); await watch(PAGE, 'the page moves when the mode opens', 400);
        document.querySelector('.xd [data-a=next]').click(); await watch(PAGE, 'the page moves at the start', 200);
        for (const b of ['flag', 'next', 'next', 'flag', 'next', 'prev', 'next', 'next', 'next']) { const e = document.querySelector(`.xd [data-a=${b}]`), was = rect(FRAME.replace('.xd .ex-top>*', '.xd .ex-top>:not(.ex-pos)')); e.click(); await watch(FRAME, `the frame moves after ${b}`, 250); if (rect(FRAME.replace('.xd .ex-top>*', '.xd .ex-top>:not(.ex-pos)')) !== was) out.add(`the frame jumps on ${b}`); }
        window.confirm = () => true; const was = rect(PAGE); document.querySelector('.xd [data-a=leave]').click(); await watch(PAGE, 'the page moves after leaving', 300); if (rect(PAGE) !== was) out.add('the page is not as it was');
        return [...out];
      });
      assert(!bad.length, bad.join(', '));
    }, MOTION],
  ]),
  ['pbq', 'every answer grid scores full marks when solved, and says so', async p => {
    const grids = await p.evaluate(async () => (await import('/certs/netplus/pbq.js')).PBQS.filter(q => q.type === 'grid' && !q.dnd).map(q => ({ id: q.id, rows: q.rows })));
    assert(grids.length >= 10, `only ${grids.length} answer grids`);
    for (const q of grids) {
      await p.click(`.pbq-card[data-id="${q.id}"]`);
      for (const [r, row] of q.rows.entries()) for (const [k, c] of (row.cells || []).entries()) {
        if (c.opts) await p.selectOption(`[data-key="${r}-${k}"]`, String(c.a));
        else if (c.input) await p.fill(`[data-key="${r}-${k}"]`, c.a[0]);
      }
      await p.click('.pbq-host [data-a=check]');
      assert(/100%/.test(await p.textContent('.pbq-score')), `${q.id} does not reach 100%`);
      await p.click('[data-a=back]');
      await p.waitForSelector('.pbq-card', { state: 'attached' });
    }
  }],
  ['pbq', 'quarantine: the deny only works above the permits', async p => {
    await p.click('.pbq-card[data-id="sim-quarantine"]');
    const score = async () => { await p.click('.pbq-host [data-a=check]'); return (await p.textContent('.pbq-score')).trim(); };
    assert(/^0 of 4/.test(await score()), 'an untouched network scores points');
    await p.click('.sim-node[data-n=FW1]');
    await p.click('.sim-tabs button:has-text("Access Control List")');
    await p.selectOption('.sim-add [data-n=action]', 'deny');
    await p.fill('.sim-add [data-n=src]', '10.1.10.66');
    await p.click('.sim-add [data-op=add]');
    assert(/^0 of 4/.test(await score()), 'a deny below the permits scores points');
    for (let i = 4; i > 0; i--) await p.click(`.sim-acl tr[data-i="${i}"] [data-op=up]`);
    assert(/^4 of 4/.test(await score()), 'the correct rule order does not score 4 of 4');
  }],
  ['exam', 'a full exam runs, submits, and is saved', async p => {
    p.on('dialog', d => d.accept());
    await p.click('[data-m=full]');
    assert(/1 of 90/.test(await p.textContent('.ex-pos')), 'full exam is not 90 questions');
    for (let i = 0; i < 6; i++) await p.click('.ex-foot [data-a=next]');
    await p.click('.ex-body .opt >> nth=0');
    await p.click('.conf [data-g="1"]');
    await p.click('[data-a=flag]');
    await p.click('.ex-top [data-a=review]');
    assert(/89 unanswered/.test(await p.textContent('.ex-rev')), 'review does not count unanswered questions');
    await p.click('.ex-rev [data-a=submit]');
    await p.waitForFunction(() => (JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}').exams || []).length === 1);
    const s = await saved(p), [[id, a]] = Object.entries(s.ans);
    assert(Object.keys(s.ans).length === 1 && a.v < 1 && s.miss[id] && !s.miss[id].ok, 'the guessed exam answer was not sent to Mixed review');
    await go(p, '#review');
    await p.waitForFunction(() => /^1 (missed question|lucky guess) waiting/.test(document.querySelector('#rvinfo')?.textContent));
  }],
  ...[['sc200.html#kql'], ['ms700.html#pwsh'], ['netplus.html#lab'], ['secplus.html#commands'], ['ms700.html#pwsh', 'phone']].map(([route, phone]) => [route, `the command list says what each topic is and shows one at a time${phone ? ', from a menu on a phone' : ''}, at one height`, async p => {
    if (phone) await p.setViewportSize({ width: 390, height: 844 });
    await reveal(p.locator('.cmdl-in'));
    const high = () => p.locator('.cmdl').evaluate(x => x.offsetHeight), before = await high(), names = await p.locator('.cmdl-i b').allTextContents();
    assert(await p.isVisible('.cmdl-a') === !phone && await p.isVisible('.cmdl select') === !!phone, 'the wrong kind of menu shows');
    for (const n of [names[names.length - 1], names[1]]) {
      await openList(p, n);
      assert(await p.locator('.cmdl-p section:visible').count() === 1 && await p.locator('.cmdl-p section.on h4').textContent() === n, `${n} does not open alone`);
      assert(await high() === before, 'the list changes height');
    }
    if (!phone) assert(before < 660, `the list is ${before}px high`);
  }]),
  ['ms700.html#pwsh', 'a command explains itself on hover, on tap, and in the editor', async p => {
    const tip = async what => { await p.waitForFunction(w => document.querySelector('.cmd-tip.on b')?.textContent === w, what, { timeout: 3000 }); };
    await reveal(p.locator('.cmdl'));
    await openList(p, 'Teams');
    await p.hover('.ps-k code:text-is("Get-Team")'); await tip('Get-Team');
    await openList(p, 'Call queues');
    await p.click('.ps-k code:text-is("New-CsCallQueue")'); await tip('New-CsCallQueue');
    await p.fill('.kq-ed textarea', 'Get-TeamUser -GroupId 1');
    await p.evaluate(() => scrollTo(0, 0));
    const b = await p.locator('.kq-ed pre i.o').first().boundingBox();
    await p.mouse.move(b.x + 5, b.y + 5); await tip('Get-TeamUser');
  }],
  ['sc200.html#kql', 'a word of KQL explains itself in the list, in the editor, and in a lesson, but not in a quiz', async p => {
    const tip = what => p.waitForFunction(w => document.querySelector('.cmd-tip.on b')?.textContent === w, what, { timeout: 3000 });
    await reveal(p.locator('.cmdl'));
    await openList(p, 'Count and group');
    await p.hover('.ps-k code:text-is("arg_max()")'); await tip('arg_max()');
    await p.fill('.kq-ed textarea', 'AlertInfo | summarize count()');
    const b = await p.locator('.kq-ed pre i.f').first().boundingBox();
    await p.mouse.move(b.x + 5, b.y + 5); await tip('count()');
    await go(p, '#obj-3-1a');
    await p.locator('.view pre i.t[data-cmd="1"]').first().hover(); await tip('DeviceProcessEvents');
    await p.locator('.view code i[data-cmd]:text-is("summarize")').first().focus(); await tip('summarize');
    assert(!await p.locator('.q [data-cmd="1"]').count(), 'a quiz question explains its own words');
  }],
  ['secplus.html#exam', 'the Security+ exam starts with five PBQs, one of them a simulation, and is saved', async p => {
    p.on('dialog', d => d.accept());
    await p.click('[data-m=full]');
    let sims = 0;
    for (let i = 0; i < 5; i++) { assert(!await p.locator('.ex-body .opt').count(), `question ${i + 1} is not a PBQ`); sims += await p.locator('.ex-body .simx, .ex-body [class*=sim]').count() ? 1 : 0; await p.click('.ex-foot [data-a=next]'); }
    assert(/6 of 90/.test(await p.textContent('.ex-pos')) && await p.locator('.ex-body .opt').count() >= 4, 'multiple choice does not follow the PBQs');
    assert(sims === 1, `${sims} simulations instead of one`);
    await p.click('.ex-body .opt >> nth=0');
    await p.click('.ex-top [data-a=review]');
    await p.click('.ex-rev [data-a=submit]');
    await p.waitForFunction(() => (JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}').courses?.secplus?.exams || []).length === 1);
  }],
  ['secplus.html#breakin', 'the break-in lab: each attack works, a weak repair is refused, and with parameters the same attack fails', async p => {
    const A = '.bi-1', B = '.bi-fix', msg = f => p.textContent(`${f}>.kq-msg`), act = actor(p);
    await p.fill(`${A} [data-f=email]`, 'nobody@example.com'); await act(A, '^Wrong email');
    for (const i of [0, 1, 2]) { await p.click(`${A} [data-i="${i}"]`); await p.click(`${A} [data-a=show]`); await act(A, '^Right'); }
    const kept = async why => { for (const [i, t] of [[0, /^'$/], [1, /^' OR/], [2, /^lucy/]]) { await p.click(`${A} [data-i="${i}"]`); assert(t.test(await p.inputValue(`${A} [data-f=email]`)) && /^Right/.test(await msg(A)), `step ${i + 1} was cleared by ${why}`); } };
    await kept('another step');
    await p.reload(); await p.waitForFunction(() => document.querySelector('.bi-1>.kq-msg.ok')); await kept('a reload');
    for (const [i, re] of [[0, '^The attacker still'], [1, "^Liam O'Brien can't"], [2, '^The attacker still']]) { await p.click(`${B} [data-x="${i}"]`); await act(B, re); }
    await p.fill(`${B} textarea`, 'while (true) {}'); await act(B, '^This code does not run');
    await p.fill(`${B} textarea`, `const e = form.email.replaceAll("'", "''"), u = db.get("SELECT name, role FROM customers WHERE email = '" + e + "' AND pw_hash = '" + hash(form.password) + "'");\nreturn u ? signIn(u) : "No";`);
    await act(B, '^All tests pass');
    await p.fill(`${B} textarea`, 'const u = db.get("SELECT name, role FROM customers WHERE email = ?", [form.email]);\nreturn u ? signIn(u) : "No";'); await act(B, '^Any password');
    await p.click(`${B} [data-a=show]`); await act(B, '^Right');
    await p.click(`${B} [data-a=again]`);
    await p.waitForFunction(() => /^Your repair holds/.test(document.querySelector('.bi-1>.kq-msg').textContent));
    assert(Object.keys((await saved(p)).courses.secplus.labs).filter(k => k.startsWith('brk:')).length === 4, 'the tasks were not saved');
    await p.click(`${A} [data-a=reset]`);
    assert(!await p.locator(`${A} .done`).count() && await p.inputValue(`${A} [data-f=email]`) === '', 'Start over does not clear every step');
  }],
  ['secplus.html#breakin', 'the directory traversal lab: ../ leaves the folder, a filter is tricked, and only a check of the result holds', async p => {
    await p.click('[data-lab=brf]');
    const A = '.bi-1', B = '.bi-fix', act = actor(p), got = () => p.textContent('.bi-text');
    await p.click(`${A} [data-file="the-harbor.txt"]`); await p.waitForFunction(() => /^A normal sample/.test(document.querySelector('.bi-1>.kq-msg').textContent));
    await p.click(`${A} [data-a=leave]`); await p.fill(`${A} [data-f=file]`, '%2e%2e%2fconfig.env'); await act(A, '^Right'); assert(/DB_PASSWORD/.test(await got()), 'an encoded address is not decoded');
    await p.fill(`${A} [data-f=file]`, '../../../../etc/shadow'); await act(A, '^Permission denied');
    for (const i of [0, 1, 2]) { await p.click(`${A} [data-i="${i}"]`); await p.click(`${A} [data-a=show]`); await act(A, '^Right'); }
    for (const [i, re] of [[0, '^The attacker still'], [1, '^The filter can'], [2, '^"Wait'], [3, '^Right'], [4, '^Right']]) { await p.click(`${B} [data-x="${i}"]`); await act(B, re); }
    await p.fill(`${B} textarea`, 'const p = resolve("/var/www/shop/samples/" + form.file);\nif (!p.startsWith("/var/www/shop/samples")) return "No";\nreturn files.read(p) || "No";'); await act(B, '^The folder next door');
    await p.click(`${B} [data-a=show]`); await act(B, '^Right'); await p.click(`${B} [data-a=again]`);
    await p.waitForFunction(() => /^Your repair holds/.test(document.querySelector('.bi-1>.kq-msg').textContent));
    await p.reload(); await p.waitForFunction(() => document.querySelector('[data-lab=brf].on.done') && document.querySelector('.bi-1>.kq-msg.ok'));
  }],
  ['secplus.html#breakin', 'the request forgery lab: the cookie comes along, SameSite alone does not hold, and a token does', async p => {
    await p.click('[data-lab=brc]');
    const A = '.bi-1', B = '.bi-fix', act = actor(p), told = re => p.waitForFunction(r => new RegExp(r).test(document.querySelector('.bi-1>.kq-msg').textContent), re).catch(async () => assert(false, `expected ${re}, got: ${await p.textContent('.bi-1>.kq-msg')}`));
    const lure = async re => { await p.click(`${A} [data-a=lure]`); await p.click(`${A} [data-a=click]`); await told(re); };
    await p.click(`${A} [data-a=show]`); await act(A, '^Right');
    await p.click(`${A} [data-i="1"]`); await lure('^The shop has no such page');
    await p.click(`${A} [data-a=leave]`); await p.fill(`${A} textarea`, '<img src="https://shop.birchline.example/account/email?email=mallory@evil.example">'); await p.click(`${A} [data-a=lure]`); await told('^Right');
    await p.click(`${A} [data-a=show]`); await lure('^Right');
    await p.click(`${A} [data-i="2"]`); await lure('^The cookie stayed');
    await p.click(`${A} [data-a=show]`); await lure('^Right');
    for (const [i, re] of [[0, '^The forged form still'], [1, '^The forged form still'], [2, '^The form fails, but'], [3, "^A page on the shop's own blog"], [4, '^Right']]) { await p.click(`${B} [data-x="${i}"]`); await act(B, re); }
    const code = await p.inputValue(`${B} textarea`);
    await p.fill(`${B} textarea`, code.replace('request.form.token !== user.token', '!request.form.token')); await act(B, '^Any token');
    await p.fill(`${B} textarea`, code.replace('{ token: user.token }', '{ }')); await act(B, "^Lucy can't change");
    await p.fill(`${B} textarea`, code.replace('{ token: user.token }', '{ }').replace('request.form.token !== user.token', 'request.headers.origin !== "https://shop.birchline.example"')); await act(B, '^Right');
    await p.click(`${B} [data-a=again]`); await told('^Your repair holds');
  }],
  ...[[1280, 620], [1366, 660], [1536, 730], [390, 800]].map(([width, height]) => ['secplus.html#breakin', `the break-in labs at ${width} by ${height}: each part fits the window, and nothing moves on a press`, async p => {
    await p.setViewportSize({ width, height });
    for (const lab of ['brk', 'brf', 'brc']) {
      await p.click(`[data-lab=${lab}]`); await p.waitForFunction(() => document.querySelector('.bi-read').textContent);
      const at = {}, look = async (fig, why) => {
        await p.waitForTimeout(60);
        const now = await p.evaluate(f => { const F = document.querySelector(f), top = F.getBoundingClientRect().top; return ['.bi-2col', '.bi-db .bi-read', '.bi-db .bi-ans', '.bi-t button:last-child', ':scope>.kq-bar', ':scope>.kq-msg'].map(s => [s, F.querySelector(s)]).filter(([, e]) => e?.checkVisibility()).map(([s, e]) => [s, Math.round(e.getBoundingClientRect().top - top)]); }, fig);
        for (const [s, y] of now) { const k = fig + s; at[k] ??= y; assert(Math.abs(at[k] - y) <= 1, `${lab}: ${k} moved by ${y - at[k]}px (${why})`); }
      };
      for (const i of [0, 1, 2]) {
        await p.click(`.bi-1 [data-i="${i}"]`); await look('.bi-1', `step ${i + 1}`); await p.click('.bi-1 [data-a=show]'); await look('.bi-1', `answer ${i + 1}`);
        if (lab === 'brc' && i) { await p.click('.bi-1 [data-a=lure]'); await look('.bi-1', `lure ${i + 1}`); await p.click('.bi-1 [data-a=click]'); } else await p.click('.bi-1 [data-a=check]');
        await p.waitForSelector('.bi-1>.kq-msg.ok'); await look('.bi-1', `result ${i + 1}`);
      }
      for (let x = 0; x < await p.locator('[data-x]').count(); x++) {
        await p.click(`[data-x="${x}"]`); await look('.bi-fix', `repair ${x}`); await p.click('.bi-fix [data-a=check]'); await p.waitForSelector('.bi-fix>.kq-msg:is(.ok,.bad,.tip)');
        for (let t = 0; t < 6; t++) { await p.click(`.bi-t [data-t="${t}"]`); await look('.bi-fix', `repair ${x}, test ${t + 1}`); }
      }
      if (width > 1000) for (const f of ['.bi-1', '.bi-fix']) { const h = await p.locator(f).evaluate(x => x.offsetHeight); assert(h <= height - 150, `${lab} ${f} is ${h}px tall`); }
    }
  }]),
  ['secplus.html#commands', 'the command search finds a goal, and a command explains itself', async p => {
    await reveal(p.locator('#cfindq'));
    await p.locator('#clist .on code[data-cmd="1"]').first().hover();
    assert(await p.locator('#cmdtip.on').count() === 1, 'a command in the list does not explain itself');
    await p.fill('#cfindq', 'has this file been changed');
    assert(await p.textContent('.cfind-j h3') === 'Check whether a file was changed', 'the wrong job comes first');
    assert(await p.isHidden('#clist') && await p.locator('.cfind-c dt').count() > 0, 'the results do not take the place of the list');
  }],
  ['sc200.html#kql', 'the search turns a goal into a query, and Try it runs it', async p => {
    await reveal(p.locator('#cfindq'));
    await p.fill('#cfindq', 'who clicked the phishing link');
    assert(await p.textContent('.cfind-j h3') === 'Find who clicked a link', 'the wrong goal comes first');
    assert(await p.isHidden('#kqlist') && await p.locator('.cfind-c dt').count() > 0, 'the results do not take the place of the list');
    await p.locator('[data-try]').first().click();
    assert((await p.inputValue('.kq-ed textarea')).startsWith('UrlClickEvents'), 'Try it does not fill the console');
    await p.click('.kq [data-a=run]');
    assert(await p.locator('.kq-out tbody tr').count() === 2, 'the query does not find the two clicks');
  }],
  ['ms700.html#pwsh', 'the search turns a goal into commands, and Try it runs them', async p => {
    await reveal(p.locator('#cfindq'));
    await p.fill('#cfindq', 'stop people from recording');
    assert(await p.textContent('.cfind-j h3') === 'Stop people from recording meetings', 'the wrong job comes first');
    assert(await p.isHidden('#pslist') && await p.locator('.cfind-c dt').count() > 0, 'the results do not take the place of the list');
    await p.locator('[data-try]').first().click();
    assert((await p.inputValue('.kq-ed textarea')).includes('AllowCloudRecording'), 'Try it does not fill the console');
    await p.click('.kq [data-a=run], .ps [data-a=run]');
    assert(!await p.locator('.ps-o .e').count(), 'the script fails in the console');
    await p.fill('#cfindq', 'qwertz');
    assert(/Nothing found/.test(await p.textContent('.cfind-n')) && !await p.locator('.cfind-j').count(), 'no answer when nothing fits');
    await p.click('.cfind-in .btn');
    assert(await p.isVisible('#pslist') && await p.inputValue('#cfindq') === '', 'Clear does not bring the list back');
    await p.locator('.cfind-eg button').nth(1).click();
    assert(await p.locator('.cfind-j').count() > 0, 'an example does not search');
  }],
  ['netplus.html#lab', 'the command search finds a goal, and Run types it in the right console', async p => {
    await reveal(p.locator('#cfindq'));
    await p.fill('#cfindq', 'move a pc to another vlan');
    assert(await p.textContent('.cfind-j h3') === 'Put a port in a VLAN', 'the wrong job comes first');
    await p.locator('.cfind-j [data-run]').first().click();
    await p.waitForFunction(() => /access vlan 20[\s\S]*end[\s\S]*SW1#\s*$/.test(document.querySelector('.term').textContent));
    assert(!await p.locator('.term .e').count(), 'a line fails on the switch');
    await p.fill('#cfindq', 'what is my ip');
    // PowerShell first, then cmd: each Run starts the right shell on the PC.
    for (const [i, want] of [[1, /PS C:[^>]*>Get-NetIPAddress/], [0, /system32>ipconfig\n[\s\S]*Default Gateway/]]) {
      await (await reveal(p.locator('.cfind-j').first().locator('[data-run]').nth(i))).click();
      await p.waitForFunction(r => new RegExp(r).test(document.querySelector('.term').textContent.replace(/> /g, '>')), want.source);
    }
    await p.fill('#cfindq', 'block traffic with an access list');
    assert(!await p.locator('.cfind-j').first().locator('[data-run]').count(), 'a job that the lab can\'t do has a Run button');
  }],
  ['netplus.html#lab', 'everyday PowerShell commands work on files, services and programs', async p => {
    const type = async (line, want) => { await p.fill('.term .inl input', line); await p.keyboard.press('Enter'); await p.waitForFunction(r => new RegExp(r).test(document.querySelector('.term').textContent), want.source); };
    await p.fill('#cfindq', 'printer stuck restart spooler');
    await p.locator('.cfind-j [data-run]').first().click();
    await p.waitForFunction(() => /Restart-Service Spooler\n[\s\S]*system32> ?$/.test(document.querySelector('.term').textContent));
    await type('cd C:\\Lab', /PS C:\\Lab> ?$/);
    await type('dir', /Directory: C:\\Lab[\s\S]*inventory\.csv[\s\S]*Lab> ?$/);
    await type('Select-String ERROR app.log', /app\.log:2:[\s\S]*app\.log:4:/);
    await type('Start-Sleep 1', /Start-Sleep 1\s+PS C:\\Lab> ?$/);
    await type('Get-Location', /C:\\Lab\s+PS C:\\Lab> ?$/);
    assert(!await p.locator('.term .e').count(), 'a command fails');
  }],
  ['ms700.html#pwsh', 'everyday PowerShell commands work on files and explain commands', async p => {
    const run = async q => { await p.fill('.kq-ed textarea', q); await p.click('.ps [data-a=run]'); return p.textContent('.ps-o'); };
    assert(/Lists teams/.test(await run('Get-Help Get-Team')), 'Get-Help does not explain a command');
    assert(/=>/.test(await run('Compare-Object (Get-Content people.txt) (Import-Csv staff.csv).UserPrincipalName')), 'two lists are not compared');
    assert(/^Hi ana.*\nHi ben/.test(await run('foreach ($p in Get-Content people.txt) { Write-Host "Hi $p" }')), 'Write-Host leaves gaps');
    assert(!/people/.test(await run('Remove-Item people.txt\nGet-ChildItem')), 'the file is still there');
  }],
  ['netplus.html#lab', 'a command explains itself in the console and in the list', async p => {
    await reveal(p.locator('#lablist [data-cmd="1"]').first());
    const tip = async name => { await p.waitForSelector('#cmdtip.on'); assert((await p.textContent('#cmdtip b')) === name, `the tip is not about ${name}`); };
    await openList(p, 'Show your IP address and network card');
    await p.locator('#lablist code', { hasText: 'show ip interface brief' }).hover(); await tip('show ip interface brief');
    await p.click('.termtabs [data-d=R1]'); await p.fill('.term .inl input', 'sh ip int br'); await p.keyboard.press('Enter');
    await p.waitForSelector('.term .c'); await p.locator('.term .c').first().hover(); await tip('show ip interface brief');
  }],
  ['netplus.html#obj-4-3', 'commands explain themselves in a configuration, but not in a question', async p => {
    await p.waitForSelector('pre .cm[data-cmd="1"]');
    const c = p.locator('pre .cm', { hasText: 'switchport mode access' }).first(); await c.scrollIntoViewIfNeeded(); await c.hover();
    await p.waitForSelector('#cmdtip.on'); assert((await p.textContent('#cmdtip b')) === 'switchport mode access', 'the wrong explanation');
    assert(!await p.locator('.q [data-cmd="1"], .opt [data-cmd="1"], .tc-a [data-cmd="1"]').count(), 'a question explains its commands');
  }],
  ...['ms700', 'sc200'].flatMap(c => [
  [`${c}.html#exam`, 'a Microsoft-style exam closes each part, and case answers stay out of Mixed review', async p => {
    p.on('dialog', d => d.accept());
    const pos = () => p.textContent('.ex-pos'), next = () => p.click('.ex-foot [data-a=next]');
    await p.click('[data-m=full]');
    assert(/1 of 50.*Case study/.test(await pos()), 'the full exam does not start with a case study');
    await p.click('.ex-tabs button:last-child');
    assert(await p.locator('.ex-tab:visible').count() === 1, 'the case shows more than one tab');
    await p.click('.ex-body .opt >> nth=0');
    await p.click('.conf [data-g="1"]');
    await p.click('.ex-top [data-a=review]');
    await p.click('.ex-rev [data-a=submit]');
    assert(/7 of 50.*Single questions/.test(await pos()) && await p.isDisabled('.ex-foot [data-a=prev]'), 'the case study can be reopened');
    await p.click('.ex-top [data-a=review]');
    assert(await p.locator('.ex-grid button').count() === 41, 'the review shows questions from another part');
    await p.click('.ex-rev [data-a=submit]');
    await p.click('.ex-body .opt >> nth=0');
    await next();
    assert(/49 of 50/.test(await pos()) && await p.isDisabled('.ex-foot [data-a=prev]'), 'a yes or no answer can be changed');
    for (let i = 0; i < 3; i++) await next();
    await p.waitForSelector('.ex-res');
    const s = (await saved(p)).courses[c];
    assert(s.exams.length === 1 && Object.keys(s.ans).length === 2 && !Object.keys(s.miss).length, 'the answers were not saved, or went to Mixed review');
  }],
  ]),
  ...['ms700.html#exam', 'sc200.html#exam', 'secplus.html#pbq'].map(route =>
  [route, 'every answer grid scores nothing untouched and full marks when solved', async p => {
    const bad = await p.evaluate(async c => {
      const PBQS = await (await import('/certs/index.js')).CERTS.find(x => x.key === c).pbqs(), { mountPbq } = await import('/js/pbq.js');
      const mount = (q, state) => mountPbq(document.createElement('div'), q, { exam: true, state });
      return PBQS.filter(q => q.type !== 'sim').filter(q => {
        const h = mount(q, Object.fromEntries(q.rows.flatMap((r, i) => (r.cells || []).map((c, k) => [`${i}-${k}`, c.input ? c.a[0] : String(c.a)])))), g = h.grade();
        return g.earned !== g.total || !h.answered() || mount(q, {}).grade().earned;
      }).map(q => q.id);
    }, route.split('.')[0]);
    assert(!bad.length, `cannot be solved, or scores untouched: ${bad}`);
  }]),
  ['secplus.html#pbq', 'every simulation is solved by its fix, and not by a tempting shortcut', async p => {
    p.on('dialog', d => d.accept());
    assert(await p.locator('.pbq-card').count() === 24 && await p.locator('.gl-g').count() === 2, 'the page does not list 24 PBQs in two groups');
    const score = async want => { await p.click('.pbq-host [data-a=check]'); const s = (await p.textContent('.pbq-score')).trim(); assert(s.startsWith(want), `scores "${s}", not ${want}`); };
    const list = async n => {
      if (!await p.locator('[data-w=FW1]').count()) { await p.click('.sim-node[data-n=FW1]'); await p.click('[data-w=FW1] .sim-tabs button:has-text("Access Control List")'); }
      await p.selectOption('[data-w=FW1] [data-a=pick]', n);
    };
    const op = (i, o) => p.click(`.sim-acl tr[data-i="${i}"] [data-op=${o}]`);
    const permit = async (src, dst, port, line) => { // a new rule lands at the bottom, so move it up to `line`
      await p.selectOption('.sim-add [data-n=proto]', 'tcp');
      for (const [k, v] of Object.entries({ src, dst, port })) await p.fill(`.sim-add [data-n=${k}]`, v);
      await p.click('.sim-add [data-op=add]');
      for (let i = await p.locator('.sim-acl tr[data-i]').count() - 1; i > line; i--) await op(i, 'up');
    };
    const start = async id => { if (await p.locator('.pbq-host').count()) await p.click('[data-a=back]'); await p.click(`.pbq-card[data-id="${id}"]`); await score('0 of'); };

    await start('sp-backout');
    await list('GUEST_IN'); await op(0, 'del');
    await list('CLINIC_IN'); await op(1, 'del'); await score('4 of 5'); // without the deny, the clinic reaches the backup server
    await p.click('.sim-bar [data-a=reset]'); await score('0 of 5');
    await list('GUEST_IN'); await op(0, 'del');
    await list('CLINIC_IN'); await op(1, 'dn'); await op(2, 'dn'); await score('5 of 5');

    await start('sp-zones');
    await list('OUTSIDE_IN'); await op(0, 'del'); await permit('any', '172.16.50.10', '443', 0);
    await list('DMZ_IN'); await op(0, 'del'); await permit('172.16.50.10', '10.1.30.15', '1433', 1); await score('3 of 6'); // the database rule is below the deny
    await op(1, 'up');
    await list('LAN_IN'); await op(0, 'del'); await score('4 of 6'); // nobody can use SSH, not even the admin
    await permit('10.1.10.5', '172.16.50.10', '22', 0); await score('6 of 6');

    await start('sp-remote');
    await list('CONTRACTOR_IN'); await op(0, 'del'); await permit('10.1.90.0/24', '10.1.70.10', '3389', 0);
    await list('STAFFVPN_IN'); await op(0, 'del');
    await p.click('[data-w=FW1] .sim-x'); await p.click('.sim-node[data-n=SW1]');
    await p.click('[data-w=SW1] tr[data-p="Gi0/9"] [data-f=toggle]'); await score('5 of 6'); // shut down, but not in the parking VLAN
    await p.selectOption('[data-w=SW1] tr[data-p="Gi0/9"] [data-f=vlan]', '99'); await score('6 of 6');
    assert((await saved(p)).courses.secplus.pbq['sp-remote'].best === 100, 'the result is not saved');
  }],
  ['plan', 'an exam date builds a week-by-week plan that persists', async p => {
    const date = new Date(Date.now() + 56 * 864e5).toISOString().slice(0, 10);
    await p.fill('[data-k=date]', date);
    await p.waitForSelector('.pl-week li');
    await p.reload(); await ready(p);
    await p.waitForSelector('.pl-week li');
    assert(await p.locator('.pl-week').count() >= 8, 'plan is missing weeks');
  }],
  ['acronyms', 'search filters the list and quiz mode starts', async p => {
    await p.fill('.acr-q', 'OSPF');
    assert(await p.locator('.acr .ac').count() < 5, 'search did not filter');
    await p.click('.one-h [data-m=quiz]');
    assert(await p.locator('#acr button').count() > 1, 'quiz mode did not start');
  }],
  ['pages/az900.html', 'days, sections and topics open from the menu and by address', async p => {
    const shown = () => p.locator('#view > article:visible').evaluateAll(a => a.map(x => x.id).join());
    assert(await shown() === 'home', 'does not start at home');
    const list = p.locator('.dom[data-p=day-3] .items'), press = () => p.click('.dom[data-p=day-3] .dh > a');
    await press(); await p.waitForSelector('#day-3', { state: 'visible' }); // the address changes a moment before the page does
    assert(await shown() === 'day-3' && await list.isVisible(), 'the heading did not open its day and list');
    await press(); assert(!await list.isVisible(), 'a second press on the heading did not close the list');
    await press(); assert(await list.isVisible(), 'a third press on the heading did not open the list again');
    await p.click('.dom[data-p=day-3] a[href="#d3-4"]');
    await p.waitForFunction(() => scrollY > 500);
    assert(await shown() === 'day-3', 'a section link did not open its day');
    await p.click('#day-3 .pager .next');
    await p.waitForFunction(() => scrollY === 0);
    assert(await shown() === 'day-4', 'the pager did not open the next day');
    await p.evaluate(() => { location.hash = 'topic-5'; });
    await p.waitForFunction(() => document.querySelector('#topic-5').open && !document.querySelector('#day-6').hidden);
  }],
  ['pages/az900.html', 'the teaching figures answer, and recall is saved', async p => {
    await p.evaluate(() => { location.hash = 'day-1'; });
    assert(await p.locator('#day-1 .tc-start').isVisible(), 'day 1 does not open with its problem');
    const ask = p.locator('#d1-1 .tc-a');
    await ask.locator('button').nth(0).click();
    assert(await ask.locator('.kq-msg.bad.on').isVisible(), 'a wrong answer gets no reason');
    await ask.locator('button').nth(2).click();
    assert(await ask.locator('.kq-msg.ok.on').isVisible(), 'the right answer is not accepted');
    await p.locator('#d1-r [data-v=yes]').first().click();
    await p.reload();
    assert(/^1 of/.test(await p.locator('#d1-r .hintx').textContent()), 'recall was not saved');
  }],
  ['pages/az900.html', 'practice questions grade, and a miss waits to be repeated', async p => {
    // Recall answers from before the page had its own progress move over.
    await p.evaluate(() => { localStorage.setItem('certstudy.progress.v1', '{"labs":{"rc:az1:0":{"ok":true,"t":1}}}'); location.hash = 'practice'; });
    await p.reload(); await p.waitForSelector('#practice .q .opt');
    const { q, right } = await p.evaluate(async () => { const B = await (await import('/certs/az900/catalog.js')).default.bank(), q = document.querySelector('#practice .qt').textContent, x = Object.values(B).flat().find(x => x.q === q); return { q, right: [].concat(x.a).map(k => x.o[k]) }; });
    const opts = p.locator('#practice .opt'), wrong = (await opts.locator('span:last-child').allTextContents()).map((t, i) => [t, i]).filter(([t]) => !right.includes(t));
    for (const [, i] of wrong.slice(0, right.length)) await opts.nth(i).click();
    if (right.length > 1) { if (wrong.length < right.length) await opts.nth((await opts.locator('span:last-child').allTextContents()).indexOf(right[0])).click(); await p.click('#practice [data-a=check]'); }
    assert(/Incorrect/.test(await p.textContent('#practice .fbk')), 'a wrong answer was accepted');
    const s = (await saved(p)).courses.az900;
    assert(Object.keys(s.miss).length === 1 && s.labs['rc:az1:0'].ok, 'the miss or the old recall answer is not in the AZ-900 progress');
    await p.click('.az-sets [data-s=miss]');
    assert(await p.textContent('#practice .qt') === q, 'the missed question does not come back');
  }],
  ['pages/az900.html', 'the practice exam has 40 questions, is saved, and asks new ones next time', async p => {
    p.on('dialog', d => d.accept());
    await p.evaluate(() => { location.hash = 'exam'; });
    await p.click('[data-m=full]');
    assert(/1 of 40/.test(await p.textContent('.ex-pos')), 'the exam does not have 40 questions');
    const asked = [];
    for (let i = 0; i < 40; i++) { const o = p.locator('.ex-body .opt'); if (await o.count()) { asked.push(await p.textContent('.ex-body .qt')); await o.first().click(); } if (i < 39) await p.click('.ex-foot [data-a=next]'); }
    assert(asked.length === 35, `${asked.length} single questions instead of 35`);
    await p.click('.ex-top [data-a=review]'); await p.click('.ex-rev [data-a=submit]');
    await p.waitForSelector('.ex-res');
    assert((await saved(p)).courses.az900.exams[0].pbq.length === 5, 'the exam was not saved');
    for (const a of await p.locator('.ex-weak a').evaluateAll(l => l.map(a => a.hash.slice(1)))) assert(await p.locator(`[id="${a}"]`).count(), `#${a} does not exist`);
    await p.click('[data-a=again]'); await p.click('[data-m=full]');
    for (let i = 0; i < 40; i++) { if (await p.locator('.ex-body .opt').count()) assert(!asked.includes(await p.textContent('.ex-body .qt')), 'the second exam repeats a question'); if (i < 39) await p.click('.ex-foot [data-a=next]'); }
  }],
  ['pages/az900.html', 'checklist ticks persist under the existing keys', async p => {
    // Ticks saved before the page was redesigned still show, by position under the same key.
    await p.evaluate(() => { localStorage.setItem('az900v2-cloud', '{"c1":true}'); location.hash = 'd5-6'; });
    await p.reload();
    const box = p.locator('[data-store="az900v2-cloud"] input');
    assert(await box.nth(1).isChecked() && !await box.nth(0).isChecked(), 'saved ticks were lost');
    await box.nth(0).click();
    await p.reload();
    assert(await box.nth(0).isChecked(), 'a new tick did not persist');
  }],
  ['pages/az900.html', 'Explain differently gets an answer', async p => {
    await p.evaluate(() => document.querySelector('.ai-explain-btn').click());
    await p.waitForFunction(() => /^Stubbed: Explain this topic/.test(document.querySelector('.ai-explain-output').textContent));
  }, TUTOR],
  ['obj-1-1', 'a question says "Your turn" until it is answered right, and information never does', async p => {
    const f = p.locator('[data-w=ask] .fig').first(), tag = () => f.evaluate(x => getComputedStyle(x.querySelector('.bar'), '::before').content);
    assert(await tag() === '"Your turn"', `it opens with ${await tag()}`);
    assert(!await p.locator(':is([data-w=explorer],[data-w=layers],[data-w=worked]) .turn').count(), 'a figure that only informs asks for a turn');
    const n = await f.locator('.tc-o button').count(); let right = -1;
    for (let i = 0; i < n && right < 0; i++) { await f.locator('.tc-o button').nth(i).click(); const ok = await f.locator('.tc-o .ok').count(); assert(!!ok === await f.evaluate(x => x.classList.contains('fin')), 'the title bar does not follow the answer'); if (ok) right = i; }
    await f.locator('.tc-o button').nth(right ? 0 : 1).click();
    assert(/Done/.test(await tag()), 'it forgets the right answer');
    const m = p.locator('[data-w=recall]');
    for (const b of await m.locator('[data-v=yes]').all()) { assert(!await m.locator('.fin').count(), 'recall is done too early'); await b.click(); }
    assert(await m.locator('.turn.fin').count(), 'recall is not done after the last answer');
  }],
  ['obj-1-2', 'a page change crossfades, and Back returns to the same spot', async p => {
    const settled = () => p.waitForFunction(() => !document.documentElement.dataset.swap && !document.querySelector('.side').matches(':empty'));
    await p.evaluate(() => scrollTo(0, 1500)); await p.waitForTimeout(400);
    const spot = await p.evaluate(() => { const e = document.elementFromPoint(700, 300); window.spot = e.textContent.slice(0, 60); return window.spot; });
    await p.locator('.side a[href="#obj-1-3"]').click();
    await p.waitForFunction(() => document.documentElement.dataset.swap === 'page', null, { polling: 10 });
    await settled();
    assert(await p.evaluate(() => scrollY) === 0 && /cloud/i.test(await p.locator('h1').textContent()), 'the new page does not start at its top');
    assert(await p.locator('.side a.on[href="#obj-1-3"]').count(), 'the menu does not show the new page');
    await p.goBack(); await p.waitForFunction(() => /appliances/i.test(document.querySelector('h1').textContent)); await settled(); await p.waitForTimeout(300);
    const y = await p.evaluate(() => scrollY), now = await p.evaluate(() => document.elementFromPoint(700, 300).textContent.slice(0, 60));
    assert(Math.abs(y - 1500) < 3 && now === spot, `Back lands at ${y}, on "${now}"`);
  }, MOTION],
  ['obj-1-2', 'a figure glides to its new height, and the pill slides', async p => {
    const r = await p.evaluate(async () => {
      const b = [...document.querySelectorAll('[data-w=explorer] .bar .seg button:not(.on)')][0], box = b.closest('[data-w]'), hs = [];
      b.scrollIntoView({ block: 'center' }); hs.push(box.offsetHeight); b.click();
      let pill = false; const t = performance.now();
      while (performance.now() - t < 700) { await new Promise(requestAnimationFrame); hs.push(box.offsetHeight); pill ||= !!box.querySelector('.pillx'); }
      return { hs, pill, left: !!box.querySelector('.pillx,.sliding') };
    });
    const [a, z] = [r.hs[0], r.hs.at(-1)];
    assert(r.pill && !r.left, 'the pill did not slide, or stayed behind');
    assert(a !== z && r.hs.some(h => h !== a && h !== z), `the figure jumps from ${a} to ${z}`);
  }, MOTION],
  // Every kind of page in every guide, at the size of a 14-inch laptop.
  ...['home', 'obj-1-2', 'lab', 'netlab', 'sc200.html#home', 'sc200.html#obj-2-1b', 'sc200.html#kql', 'sc200.html#desk', 'ms700.html#home', 'ms700.html#obj-1-1a', 'ms700.html#labs', 'secplus.html#home', 'secplus.html#dom-1', 'secplus.html#packets', 'secplus.html#breakin', 'secplus.html#firewall', 'pages/az900.html#home', 'pages/az900.html#day-1'].map(r => [r, 'the menu hides and comes back in one calm movement, and nothing else changes', async p => {
    await p.setViewportSize({ width: 1440, height: 810 }); await p.waitForTimeout(500);
    for (const press of ['.side .brand', '.top .menu']) { const bad = await slideMenu(p, press); assert(!bad.length, `${press}: ${bad.slice(0, 4).join('; ')}`); }
  }, MOTION]),
  // [page, what opens a screen inside it]. Without the second, the row only scrolls up.
  ...[
    ...['', 'sc200.html', 'ms700.html', 'secplus.html'].flatMap(c => [...(c ? ['labs'] : []), 'pbq', 'exam', 'acronyms', 'review', 'plan'].map(h => [c ? `${c}#${h}` : h, { pbq: '.pbq-card', labs: '.pbq-card', exam: '.ex-mode', acronyms: '.one-h [data-m=quiz]' }[h]])),
    ['pages/az900.html#exam', '.ex-mode'], ['pages/az900.html#practice'], ['obj-1-2', '.tabs [data-t=quiz]'], ['secplus.html#packets', '.cs-labs button'], ['secplus.html#breakin', '.bi-labs button'], ['secplus.html#firewall', '.cs-labs button'], ['netlab'], ['sc200.html#kql'], ['sc200.html#desk'], ['ms700.html#pwsh'],
  ].map(([r, inside]) => [r, 'a press on the open page in the menu changes only the page, with motion on', async p => {
    await p.setViewportSize({ width: 1440, height: 810 });
    if (!await p.locator('.side .nav a.on').count()) return; // not a page of this course
    if (inside) { await (await reveal(p.locator(inside).first())).click(); await p.waitForTimeout(300); }
    await p.evaluate(() => scrollTo({ top: 300, behavior: 'instant' })); await p.waitForTimeout(300);
    p.on('dialog', d => d.accept());
    const bad = await goBack(p); assert(!bad.length, bad.join('; '));
  }, MOTION]),
  ...['home', 'sc200.html#home', 'ms700.html#home', 'secplus.html#home'].map(r => [r, 'a practice page never opens empty on a slow connection, with motion on', async p => {
    await p.setViewportSize({ width: 1440, height: 810 });
    await p.route('**/*.js', async q => { await new Promise(f => setTimeout(f, 500)); await q.continue(); });
    for (const h of await p.$$eval('.side .prac a,.side .nav a', as => [...new Set(as.map(a => a.hash))].filter(h => h && !/^#(obj|dom|home)/.test(h)))) {
      const empty = await p.evaluate(async h => {
        const v = document.querySelector('.view'), old = v.firstElementChild; let empty = 0, t1 = 0; location.hash = h;
        for (const t0 = performance.now(); performance.now() - t0 < 9000 && !(t1 && performance.now() - t1 > 200);) {
          await new Promise(requestAnimationFrame); if (v.firstElementChild !== old) t1 ||= performance.now();
          const t = v.innerText.trim(); if (t.length < 40 || /^Loading/.test(t)) empty++;
        }
        return !t1 ? 'never opens' : empty && `is empty for ${empty} frames`;
      }, h);
      assert(!empty, `${h} ${empty}`);
    }
  }, MOTION]),
  // Every page where the reader goes from one lab or exercise to the next in place: [page, what to press, what must stay].
  ...[
    ['secplus.html#packets', '.cs-labs .lr-r button', '.cs-labs .lr-r button,.cs,.cs>*,.cs-st button,.cs>.kq-bar .btn,.pa,.pa>*,.pa-f>*'],
    ['secplus.html#packets', '.cs-st button', '.cs-labs .lr-r button,.cs,.cs>*,.cs-st button,.cs>.kq-bar .btn,.pa,.pa>*'],
    ['secplus.html#firewall', '.cs-labs .lr-r button', '.cs-labs .lr-r button,.cs,.cs>*,.cs-st button,.cs>.kq-bar .btn,.pa,.fl-v,.fl-v button'],
    ['secplus.html#breakin', '.bi-labs .lr-r button', '.bi-labs .lr-r button,.bi-1,.bi-1>*,.bi-fix,.bi-fix>*,.bi-1 .kq-nav button,.bi .kq-bar .btn,.bi-ask .on>.fig,.bi-ask .on>.fig>*,.bi-ask .on .tc-o button,.bi-all>.on>h2,.bi-all>.on>.callout,.bi-all>.on>.deep,.bi-all>.on>.bi-end'],
    ['secplus.html#breakin', '.bi-1 .kq-nav button', '.bi-labs .lr-r button,.bi-1,.bi-1>*,.bi-fix,.bi-fix>*,.bi-1 .kq-nav button,.bi .kq-bar .btn'],
    ['lab', '#scn button', '#scn button,#scn,#brief,.topo,.labgrid>*,.termbox,.termbox>*'],
    ['netlab', '.nl-labs button', '.nl-kinds button,.nl-labs button,.nl-fix,.nl-tools,.nl-net,.nl-map,.nl-t,.nl-side'],
    ['netlab', '.nl-kinds button', '.nl-kinds button,.nl-labs,.nl-fix,.nl-tools,.nl-net,.nl-map,.nl-t,.nl-side'],
    ['sc200.html#desk', '.ds-st button', '.ds-st button,.ds,.ds-l>*,.ds-l .kq-bar .btn,.ds-t,.ds-t button'],
    ['sc200.html#desk', '.ds-t [data-tab]', '.ds-st button,.ds,.ds-l>*,.ds-l .kq-bar .btn,.ds-t,.ds-t button'],
    ['sc200.html#desk', '.ds-ql button', '.ds-st button,.ds,.ds-l>*,.ds-l .kq-bar .btn,.ds-t,.ds-t button,.ds-ql button,.ds-m'],
    ['sc200.html#desk', '.kq-nav.now button', '.ds-st button,.ds,.ds-l>*,.ds-l .kq-bar .btn,.ds-t,.ds-t button'],
    ['sc200.html#kql', '#kqset .lr-r button', '#kqset button,.kq-frame .fig>*,.kq-frame .kq-bar .btn'],
    ['sc200.html#kql', '#kqset .lr-g button', '#kqset .lr-g button,#kqset,.kq-frame .fig>*,.kq-frame .kq-bar .btn'],
    ['ms700.html#pwsh', '#psset .lr-r button', '#psset button,.kq-frame .fig>*,.kq-frame .kq-bar .btn'],
  ].flatMap(([route, press, stay]) => [[1440, 780], [1366, 650], [768, 1000], [390, 844]].map(([width, height]) => [route, `nothing moves from one lab to the next, ${press}, ${width} px wide, with motion on`, async p => {
    await p.setViewportSize({ width, height }); await p.waitForSelector(press, { state: 'attached' });
    await p.waitForTimeout(400);
    const bad = await switchOver(p, press, stay); assert(!bad.length, bad.slice(0, 4).join('; '));
  }, MOTION])),
  ['obj-1-5', 'the theme changes behind a crossfade', async p => {
    for (const [press, kind] of [['.themebtn', 'theme']]) {
      await p.locator(press).click();
      assert(await p.evaluate(() => document.documentElement.dataset.swap) === kind, `${press} does not crossfade`);
      await p.waitForFunction(() => !document.documentElement.dataset.swap);
    }
  }, MOTION],
];

/* The real API handlers, with only the outbound calls replaced. */
async function apiStub() {
  process.env.VERCEL_ENV = 'development';
  process.env.ANTHROPIC_API_KEY = 'stub';
  const load = async f => (await import(pathToFileURL(path.join(ROOT, f)).href)).default;
  const explain = await load('api/explain.js'), progress = await load('api/progress.js');
  const realFetch = globalThis.fetch, live = !!process.env.KV_REST_API_URL, db = new Map();
  if (!live) { process.env.KV_REST_API_URL = 'stub:redis'; process.env.KV_REST_API_TOKEN = 'stub'; }
  /* The two commands api/progress.js sends; the EVAL is its compare-and-save script. */
  const redis = ([cmd, ...a]) => {
    if (cmd === 'HMGET') { const r = db.get(a[0]); return r ? [String(r.v), r.d] : [null, null]; }
    const [, , key, , version, text] = a, r = db.get(key) || { v: 0 };
    if (r.v !== version) return ['conflict', r.v, r.d ?? null];
    db.set(key, { v: r.v + 1, d: text });
    return ['saved', r.v + 1];
  };
  globalThis.fetch = async (url, init) => {
    if (url === process.env.KV_REST_API_URL) return live ? realFetch(url, init) : { ok: true, json: async () => ({ result: redis(JSON.parse(init.body)) }) };
    return { ok: true, json: async () => ({ content: [{ type: 'text', text: `Stubbed: ${JSON.parse(init.body).messages[0].content}` }] }) };
  };
  let caller = 0;
  const run = (handler, req) => new Promise(resolve => {
    const res = { setHeader() { }, status(c) { this.code = c; return this; }, json(j) { resolve({ status: this.code, json: j }); } };
    handler({ ...req, headers: { origin: 'http://localhost:3000', 'x-forwarded-for': `10.0.0.${++caller % 250}`, ...req.headers } }, res);
  });
  return {
    explain: body => run(explain, { method: 'POST', body }),
    progress: (method, headers, body) => run(progress, { method, headers, body }),
  };
}

async function pool(items, work) {
  const queue = items.slice();
  await Promise.all(Array.from({ length: WORKERS }, async () => { while (queue.length) await work(queue.shift()); }));
}

(async () => {
  const args = process.argv.slice(2), at = args.indexOf('--shard'), SHARD = (at < 0 ? '1/1' : args.splice(at, 2)[1]).split('/').map(Number), filter = args[0] || '';
  const { chromium } = loadPlaywright();
  const server = await serve(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const api = await apiStub();
  const browser = await chromium.launch();
  let failed = 0, passed = 0;
  const attempt = async (label, route, viewport, act, mode) => {
    if (!label.includes(filter)) return;
    const errors = [], others = [];
    const wire = async c => {
      c.setDefaultTimeout(15000);
      await c.route('**/api/explain', async r => { const { status, json } = await api.explain(r.request().postDataJSON()); await r.fulfill({ status, json }); });
      await c.route('**/api/progress', async r => { const q = r.request(), { status, json } = await api.progress(q.method(), q.headers(), q.postDataJSON()); await r.fulfill({ status, json }); });
    };
    const calm = mode === MOTION ? 'no-preference' : 'reduce', ctx = await browser.newContext({ viewport, reducedMotion: calm });
    try {
      await wire(ctx);
      if (mode === TUTOR) await tutorOn(ctx);
      if (mode === SYNC) await syncOn(ctx);
      const page = revealing(await open(ctx, base, route, 'dark', undefined, undefined, m => errors.push(m)));
      await act(page, async () => {
        const other = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
        others.push(other);
        await wire(other); await syncOn(other);
        const q = await open(other, base, route, 'dark', undefined, undefined, m => errors.push(m));
        await q.addStyleTag({ content: '.side{transform:none!important}' }); // the phone's menu, held open
        return q;
      });
      // The browser logs a 404 (unknown code) or 409 (another device saved first) even though the page handles it.
      if (mode === SYNC) errors.splice(0, errors.length, ...errors.filter(m => !/status of (404|409)/.test(m)));
      assert(!errors.length, `page error: ${errors.join('; ')}`);
      passed++;
      console.log(`  ok    ${label}`);
    } catch (e) {
      failed++;
      console.log(`  FAIL  ${label}\n        ${[e.message.split('\n')[0], ...errors].join('\n        ')}`);
    } finally {
      for (const c of [ctx, ...others]) await c.close();
    }
  };

  try {
    for (const topic of ['write me a poem', 'obj-1-1|anything', 'why|9-9#0', '__proto__|simpler', 'why|constructor', 42]) {
      const { status } = await api.explain({ topic });
      if (status === 400) passed++;
      else { failed++; console.log(`  FAIL  the API answered an unknown topic: ${topic}`); }
    }
    const bearer = { authorization: 'Bearer 0123456789ABCDEF' };
    for (const [want, ...req] of [
      [401, 'GET', {}], [401, 'GET', { authorization: 'Bearer short' }], [404, 'GET', { authorization: 'Bearer ZZZZZZZZZZZZZZZZ' }], [405, 'DELETE', bearer],
      [400, 'PUT', bearer, { version: 0, data: 'text' }], [400, 'PUT', bearer, { version: -1, data: {} }], [413, 'PUT', bearer, { version: 0, data: { x: 'x'.repeat(3e5) } }],
    ]) {
      const { status } = await api.progress(...req);
      if (status === want) passed++;
      else { failed++; console.log(`  FAIL  progress API: ${JSON.stringify(req).slice(0, 80)} gave ${status}, expected ${want}`); }
    }
    const sizes = [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]];
    const sweep = (await routes(ROOT)).flatMap(route => sizes.map(([name, vp]) => [`${route}  opens on ${name}`, route, vp, async p => {
      await p.waitForSelector('h1, h2', { state: 'attached', timeout: 15000 }).catch(() => {}); // a practice page loads its own module, which takes longer on a busy machine
      await p.waitForTimeout(250);
      const bad = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, text: /Widget error|Page not found/.test(document.body.textContent), h: !!document.querySelector('h1, h2') }));
      assert(bad.h, 'nothing rendered');
      assert(!bad.text, 'page shows an error');
      assert(bad.over <= 1, `scrolls sideways by ${bad.over}px`);
    }]));
    const scen = SCENARIOS.map(([route, name, act, mode]) => [`${route}  ${name}`, route, { width: 1280, height: 900 }, act, mode]);
    await pool([...scen, ...sweep].filter((_, i) => i % SHARD[1] === SHARD[0] - 1), a => attempt(...a));
  } finally {
    await browser.close();
    server.close();
  }
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})().catch(err => {
  console.error(err);
  process.exit(1);
});
