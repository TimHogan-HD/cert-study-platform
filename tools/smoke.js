#!/usr/bin/env node
/*
 * tools/smoke.js — open every page and click through every interactive feature.
 *
 *   node tools/smoke.js [filter]      only scenarios whose "route  name" contains filter
 *
 * First, every route is opened at desktop and phone width: it must render, log no
 * errors, and not scroll sideways. Then each scenario acts the way a student would
 * and asserts the observable result. /api/explain runs the real handler with the
 * call to Anthropic stubbed, so nothing leaves the machine. Exits non-zero on any
 * failure. Dev-only, like shot.js and snap.js.
 */

'use strict';

const path = require('path');
const { pathToFileURL } = require('url');
const { loadPlaywright, serve, open, ready, routes } = require('./pw');

const ROOT = path.resolve(__dirname, '..');
const WORKERS = 4;
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
const saved = p => p.evaluate(() => JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}'));
const go = async (p, hash) => { await p.evaluate(h => { location.hash = h; }, hash); await p.waitForTimeout(100); await ready(p); };

/* Type a command into the visible console and wait until it stops running. */
async function run(p, scope, cmd) {
  const input = p.locator(`${scope} .term .inl input`);
  await input.fill(cmd);
  await input.press('Enter');
  await p.waitForFunction(s => { const i = document.querySelector(`${s} .term .inl input`); return i && !i.disabled && !i.value; }, scope, { timeout: 20000 });
  return p.locator(`${scope} .term`).textContent();
}

/* Answer the quiz question on screen, right or wrong, using the lesson's own data. */
async function answer(p, right) {
  const picks = await p.evaluate(async good => {
    const { CERTS } = await import('/certs/index.js');
    // Lesson pages spell out acronyms in place (js/acro.js); drop those additions to get the authored text.
    const qt = document.querySelector('.qt').cloneNode(true);
    qt.querySelectorAll('.acx').forEach(x => x.remove());
    const text = qt.textContent;
    for (const f of Object.values(CERTS[0].lessons)) {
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

const SCENARIOS = [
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
  ['home', 'certification menu leads to the AZ-900 page and back', async p => {
    await p.click('.certsel');
    await p.click('.certmenu a[href="pages/az900.html"]');
    await p.waitForSelector('.cram-day-tabs');
    await p.click('.page-bar a');
    await ready(p);
    assert(await p.locator('.side .nav').count() === 1, 'did not return to the guide');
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
    await p.waitForSelector('.cram-day-tabs');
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
    await p.waitForFunction(() => /1 missed question waiting/.test(document.querySelector('#rvinfo').textContent));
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
    await p.waitForFunction(() => /1 lucky guess waiting/.test(document.querySelector('#rvinfo').textContent));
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
  ['obj-5-3', 'STP is spelled out as spanning tree here, and as cable in 5.2', async p => {
    const shown = () => p.evaluate(() => { const a = document.querySelector('abbr[data-acr=STP]'); a.dispatchEvent(new MouseEvent('mouseover', { bubbles: true })); return document.querySelector('.acr-tip').textContent; });
    await p.waitForSelector('abbr[data-acr=STP]');
    assert(/Spanning Tree/.test(await shown()), '5.3 does not say Spanning Tree Protocol');
    await go(p, '#obj-5-2');
    await p.waitForSelector('abbr[data-acr=STP]');
    assert(/Shielded Twisted Pair/.test(await shown()), '5.2 does not say Shielded Twisted Pair');
  }],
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
    await p.locator('#scn').selectOption({ index: 1 });
    assert(/Fault still present/.test(await p.textContent('#brief')), 'fault not present');
    await p.click('#brief [data-a=hint]');
    assert(await p.locator('#brief .hints > div').count() === 1, 'hint not shown');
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
    await calc.locator('input').first().fill('172.16.5.200');
    await p.waitForTimeout(150);
    assert(/172\.16\./.test(await calc.textContent()), 'calculator did not use the new address');
  }],
  ['pbq', 'every PBQ opens and grades without errors', async p => {
    const n = await p.locator('.pbq-card').count();
    assert(n >= 23, `only ${n} PBQs listed`);
    for (let i = 0; i < n; i++) {
      await p.locator('.pbq-card').nth(i).click();
      const check = p.locator('.pbq-host [data-a=check]').first();
      await check.waitFor();
      await check.click();
      await p.click('[data-a=back]');
      await p.waitForSelector('.pbq-card');
    }
  }],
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
      await p.waitForSelector('.pbq-card');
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
    await p.locator('.ex-body .opt').first().click();
    await p.click('.conf [data-g="1"]');
    await p.click('[data-a=flag]');
    await p.click('.ex-top [data-a=review]');
    assert(/89 unanswered/.test(await p.textContent('.ex-rev')), 'review does not count unanswered questions');
    await p.click('.ex-rev [data-a=submit]');
    await p.waitForFunction(() => (JSON.parse(localStorage.getItem('certstudy.progress.v1') || '{}').exams || []).length === 1);
    const s = await saved(p), [[id, a]] = Object.entries(s.ans);
    assert(Object.keys(s.ans).length === 1 && a.v < 1 && s.miss[id] && !s.miss[id].ok, 'the guessed exam answer was not sent to Mixed review');
    await go(p, '#review');
    await p.waitForFunction(() => /^1 (missed question|lucky guess) waiting/.test(document.querySelector('#rvinfo').textContent));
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
    await p.click('.acr-bar [data-m=quiz]');
    assert(await p.locator('#acr button').count() > 1, 'quiz mode did not start');
  }],
  ['pages/az900.html', 'day tabs, accordions and toggles switch', async p => {
    await p.locator('.cram-day-btn').nth(4).click();
    assert(await p.locator('.cram-day-panel.active').count() === 1, 'more than one day shows');
    const states = await p.evaluate(() => {
      const h = document.querySelector('.accordion-header'), b = [...document.querySelectorAll('.toggle-btn')].find(x => !x.classList.contains('active'));
      h.click(); b.click();
      return [h.nextElementSibling.classList.contains('open'), document.getElementById(b.dataset.target).classList.contains('active')];
    });
    assert(states[0], 'accordion did not open');
    assert(states[1], 'toggle did not switch its panel');
  }],
  ['pages/az900.html', 'checklist ticks persist under the existing keys', async p => {
    const key = await p.evaluate(() => { const l = document.querySelector('.checklist'); l.querySelector('.check-item').click(); return l.dataset.store; });
    assert(key.startsWith('az900v2-'), 'checklist key changed, which would lose saved ticks');
    await p.reload();
    await p.waitForFunction(() => document.querySelector('.checklist .check-item').classList.contains('checked'));
  }],
  ['pages/az900.html', 'Explain differently gets an answer', async p => {
    await p.evaluate(() => document.querySelector('.ai-explain-btn').click());
    await p.waitForFunction(() => /^Stubbed: Explain this topic/.test(document.querySelector('.ai-explain-output').textContent));
  }, TUTOR],
];

/* The real API handler, with only the outbound model call replaced. */
async function apiStub() {
  process.env.VERCEL_ENV = 'development';
  process.env.ANTHROPIC_API_KEY = 'stub';
  const { default: handler } = await import(pathToFileURL(path.join(ROOT, 'api/explain.js')).href);
  globalThis.fetch = async (url, init) => ({
    ok: true, json: async () => ({ content: [{ type: 'text', text: `Stubbed: ${JSON.parse(init.body).messages[0].content}` }] }),
  });
  let caller = 0;
  const call = body => new Promise(resolve => {
    const res = { status(c) { this.code = c; return this; }, json(j) { resolve({ status: this.code, json: j }); } };
    handler({ method: 'POST', headers: { origin: 'http://localhost:3000', 'x-forwarded-for': `10.0.0.${++caller % 250}` }, body }, res);
  });
  return call;
}

async function pool(items, work) {
  const queue = items.slice();
  await Promise.all(Array.from({ length: WORKERS }, async () => { while (queue.length) await work(queue.shift()); }));
}

(async () => {
  const filter = process.argv[2] || '';
  const { chromium } = loadPlaywright();
  const server = await serve(ROOT);
  const base = `http://127.0.0.1:${server.address().port}`;
  const api = await apiStub();
  const browser = await chromium.launch();
  let failed = 0, passed = 0;
  const attempt = async (label, route, viewport, act, mode) => {
    if (!label.includes(filter)) return;
    const errors = [];
    const ctx = await browser.newContext({ viewport });
    ctx.setDefaultTimeout(15000);
    try {
      await ctx.route('**/api/explain', async r => { const { status, json } = await api(r.request().postDataJSON()); await r.fulfill({ status, json }); });
      if (mode === TUTOR) await tutorOn(ctx);
      const page = await open(ctx, base, route, 'dark', undefined, undefined, m => errors.push(m));
      await act(page);
      assert(!errors.length, `page error: ${errors.join('; ')}`);
      passed++;
      console.log(`  ok    ${label}`);
    } catch (e) {
      failed++;
      console.log(`  FAIL  ${label}\n        ${[e.message.split('\n')[0], ...errors].join('\n        ')}`);
    } finally {
      await ctx.close();
    }
  };

  try {
    for (const topic of ['write me a poem', 'obj-1-1|anything', 'why|9-9#0', '__proto__|simpler', 'why|constructor', 42]) {
      const { status } = await api({ topic });
      if (status === 400) passed++;
      else { failed++; console.log(`  FAIL  the API answered an unknown topic: ${topic}`); }
    }
    const sizes = [['desktop', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]];
    const sweep = (await routes(ROOT)).flatMap(route => sizes.map(([name, vp]) => [`${route}  opens on ${name}`, route, vp, async p => {
      await p.waitForTimeout(250);
      const bad = await p.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, text: /Widget error|Page not found/.test(document.body.textContent), h: !!document.querySelector('h1, h2') }));
      assert(bad.h, 'nothing rendered');
      assert(!bad.text, 'page shows an error');
      assert(bad.over <= 1, `scrolls sideways by ${bad.over}px`);
    }]));
    const scen = SCENARIOS.map(([route, name, act, mode]) => [`${route}  ${name}`, route, { width: 1280, height: 900 }, act, mode]);
    await pool([...scen, ...sweep], a => attempt(...a));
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
