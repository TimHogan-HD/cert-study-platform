#!/usr/bin/env node
'use strict';
/*
 * One screen: every lab, tool, practice question and exam question must fit the window it is used in. The reader never has to
 * scroll to see the task, the tool or its buttons. This goes through every practice page of every course, opens every lab, PBQ,
 * exam question and tab, answers or checks it, and measures after every step, in a large window, a small one and a phone.
 *
 *   node tools/one.js                     everything
 *   node tools/one.js secplus.html#labs   the pages whose name contains the text
 *   node tools/one.js --size 390x700      one size
 *   node tools/one.js --shard 1/3         every third page
 *
 * The pages come from the catalogs, so a new one is checked without an entry here. Only what is meant to be read from top to
 * bottom is listed in LONG.
 */
const path = require('path');
const { pathToFileURL } = require('url');
const { loadPlaywright, serve, open } = require('./pw');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = k => { const i = args.indexOf(k); return i < 0 ? null : args.splice(i, 2)[1]; };
const SIZES = (opt('--size') || '1440x780,1366x650,390x700').split(',').map(s => s.split('x').map(Number));
const [shard, shards] = (opt('--shard') || '1/1').split('/').map(Number);
const want = args[0] || '';

// Reports and plans: nothing is solved there, so they may be long.
const LONG = ['ready', 'plan'];
// A list may scroll inside its box, below a search or a picker that stays in view, and so may the output of a console or a query.
const LIST = '.scroll,.acr,.one-s,.acr-l,textarea,select,[data-list],.st-nav,.pa-l,.bi-sql,.bi-notes>div,pre,.term,.nl-ml'; // .nl-ml: on a phone two lines of the instruction show, and More opens the rest

/* Runs in the page. */
async function walk([kind, LIST]) {
  const out = new Set(), root = document.documentElement;
  const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const main = $('.view') || $('.page-main'), seen = e => e.checkVisibility({ visibilityProperty: true });
  const press = s => { const e = typeof s === 'string' ? $(s) : s; if (e) e.click(); return !!e; };
  let n = 0;
  const look = at => {
    n++;
    // On a phone, a page marked data-phone="scroll" may be longer than the window: the one-screen rule is for desktop (one.css, "a phone").
    if (root.scrollHeight > innerHeight + 1 && !(innerWidth <= 700 && $('.wrap.one[data-phone=scroll]'))) out.add(`${at}: the page is ${root.scrollHeight}px high, the window ${innerHeight}`);
    for (const e of ($('.xd') || main).querySelectorAll('*')) { // exam-day mode lies over the page
      if (e.scrollHeight <= e.clientHeight + 2 || !e.clientHeight || e.closest(LIST) || (innerWidth <= 700 && e.matches('.nl-dev[data-phone=scroll]')) || !/auto|scroll|hidden/.test(getComputedStyle(e).overflowY) || !seen(e)) continue;
      if (e.matches('.q') && $('.fbk .btn', e)) continue; // an answered question: the reason and Next lie over its end
      out.add(`${at}: .${[...e.classList].join('.') || e.tagName} holds ${e.scrollHeight}px in ${e.clientHeight}`);
    }
  };
  const settle = async at => { await frame(); look(at); };
  const cards = () => $$('.pbq-card').map(c => c.dataset.id);

  const list = async () => { for (const b of $$('[data-g]')) { press(b); await settle(`group ${b.textContent}`); } };

  const labs = async () => {
    await list();
    for (const id of cards()) {
      press(`[data-id="${id}"]`); await frame();
      for (const b of $$('[data-k]')) { press(b); await settle(`${id}, task ${+b.dataset.k + 1}`); }
      press('[data-a=check]'); await frame(); await settle(`${id}, checked`);
      press('.po-tasks li:not([hidden]) summary'); await frame(); await settle(`${id}, steps shown`);
      press('[data-sw=portal]');
      // All parts of what is open, and all steps of a form.
      const parts = async at => {
        const steps = Math.max(1, $$('.po-steps [data-s]').length);
        for (let k = 0; k < steps; k++) {
          press($$('.po-steps [data-s]')[k]); await frame(); look(`${id}, ${at}`);
          while (!$('.po-vp [data-pg="1"]').disabled) { press('.po-vp [data-pg="1"]'); look(`${id}, ${at}`); }
        }
      };
      const acts = () => $$('.po-bar [data-act]');
      for (const p of $$('.po-menu [data-p]').map(x => x.dataset.p)) {
        const go = () => press(`.po-menu [data-p="${p}"]`);
        go(); await parts(p);
        for (let a = 0; a < acts().length; a++) { press(acts()[a]); await parts(`${p}, button ${a + 1}`); go(); }
        if (!$('.po-row')) continue;
        press('.po-row'); await parts(`${p}, first row`);
        for (let a = 0, m = acts().length; a < m; a++) { press(acts()[a]); await parts(`${p}, first row, button ${a + 1}`); go(); press('.po-row'); }
      }
      press('[data-a=list]');
    }
  };

  const pbq = async () => {
    window.confirm = () => true;
    await list();
    for (const id of cards()) {
      press(`[data-id="${id}"]`); await frame(); await settle(`${id}, open`);
      if (press('[data-v=do]')) await settle(`${id}, answers`);
      press('.pbq-host [data-a=check]'); await frame(); await settle(`${id}, checked`);
      // The same one in exam-day mode: the question, the result and its answers.
      const day = async at => { await frame(); await settle(`${id}, exam-day mode, ${at}`); if (press('.xd [data-v=do]')) await settle(`${id}, exam-day mode, ${at}, answers`); };
      if (press('.one-h [data-a=day]')) {
        await day('start'); press('.xd [data-a=next]'); await day('question'); press('.xd [data-a=next]'); await day('result');
        press('.xd [data-go]'); await day('solution'); press('.xd [data-a=prev]'); press('.xd [data-a=prev]');
      }
      press('[data-a=back]');
    }
    // A whole set, for its review and its result.
    press('[data-a=day]'); await settle('exam-day set, start'); press('.xd [data-a=next]');
    for (let i = 0; i < 9 && $('.xd').dataset.screen === 'ask'; i++) press('.xd [data-a=next]');
    await settle('exam-day set, review'); press('.xd [data-a=next]'); await settle('exam-day set, result');
  };

  const exam = async () => {
    window.confirm = () => true;
    const known = new Set();
    for (let run = 0; run < 2; run++) {
      press($$('.ex-mode')[0]);
      for (let guard = 0; guard < 130; guard++) {
        await frame();
        if (!$('.ex-shell')) break;
        if ($('.ex-rev')) { look('the list of answers'); press('.ex-rev [data-a=submit]'); continue; }
        const q = ($('.ex-body .qt') || $('.ex-body')).textContent.trim().replace(/\s+/g, ' ').slice(0, 70);
        if (!known.has(q)) { known.add(q); look(`"${q}"`); }
        press('.ex-foot [data-a=next]');
      }
      if (!press('[data-a=again]')) break;
      await frame();
    }
  };

  const quiz = async () => {
    for (let i = 0; i < 400 && !$('.q .opt'); i++) await frame();
    for (let i = 0; i < 40; i++) {
      const o = $$('.q .opt:not(:disabled)');
      if (!o.length) { look('the result'); if (!press('[data-a=again]')) break; continue; }
      const t = `"${$('.q .qt').textContent.trim().slice(0, 70)}"`, c = $('.q [data-a=check]');
      look(t); press(o[0]);
      if (c) { press(o[1]); if (c.disabled) press(o[2]); press(c); }
      look(`${t}, answered`); press('.q [data-a=next]');
    }
  };

  // Any other page: every tab, lab and menu entry in it, and the button that checks an answer.
  const any = async () => {
    await settle('open');
    const all = () => $$(['tab', 'g', 'go', 'lab', 'm', 'half', 'n'].map(k => `.view button[data-${k}]`).join());
    for (let i = 0; i < all().length && i < 90; i++) {
      const b = all()[i], at = b.textContent.trim().slice(0, 40);
      if (b.disabled) continue;
      press(b); await settle(at);
      const c = $$('.view [data-a=check]').find(seen);
      if (c && !c.disabled && !/next/i.test(c.textContent)) { press(c); await settle(`${at}, checked`); }
    }
  };

  await ({ labs, pbq, exam, review: quiz, practice: quiz }[kind] || any)();
  return { n, out: [...out] };
}

(async () => {
  const { CERTS } = await import(pathToFileURL(path.join(ROOT, 'certs/index.js')).href);
  const pages = [...CERTS.flatMap(c => c.practice.filter(p => !p.soon && !LONG.includes(p.id)).map(p => `${c.page}#${p.id}`)), 'pages/az900.html#practice', 'pages/az900.html#exam']
    .filter(r => r.includes(want)).filter((_, i) => i % shards === shard - 1);
  const browser = await loadPlaywright().chromium.launch(), server = await serve(ROOT), base = `http://127.0.0.1:${server.address().port}`;
  const jobs = SIZES.flatMap(s => pages.map(r => [r, s]));
  let bad = jobs.length ? 0 : 1;
  const worker = async () => {
    for (let job; (job = jobs.shift());) {
      const [route, [width, height]] = job, t0 = Date.now(), page = await open(browser, base, route, 'dark', { width, height });
      let r;
      try { await page.waitForTimeout(150); r = await page.evaluate(walk, [route.split('#')[1], LIST]); } catch (e) { r = { n: 0, out: [`stopped: ${e.message.split('\n')[0]}`] }; }
      if (!r.n) r.out.push('nothing was measured');
      bad += r.out.length;
      console.log(`${r.out.length ? '✗' : '✓'} ${route} at ${width}x${height}: ${r.n} screens${r.out.length ? `, ${r.out.length} problems` : ''} (${Math.round((Date.now() - t0) / 1000)} s)`);
      for (const l of r.out.slice(0, 12)) console.log(`    ${l}`);
      await page.close();
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  await browser.close(); server.close();
  console.log(bad ? `\n${bad} problems.` : '\nEverything fits one screen.');
  process.exit(bad ? 1 : 0);
})();
