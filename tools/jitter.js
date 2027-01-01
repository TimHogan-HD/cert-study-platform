#!/usr/bin/env node
/*
 * tools/jitter.js — find things that move when a reader points at or presses something.
 *
 *   node tools/jitter.js [filter] [--widths 390,1280]      filter: part of a route, or netplus
 *
 * Opens every page, points at one of each kind of control and presses every control of every
 * figure, and measures the layout before and after. It reports:
 *
 *   HOVER   a control that changes size or moves its neighbours when the pointer is on it
 *   HEIGHT  a figure that grows or shrinks when a choice in it is pressed, which moves the page below.
 *           Its message box may grow for a long message: js/motion.js glides it there once, and it stays
 *   MOVED   a control that moves away from the pointer when it is pressed
 *   SIZE    a row of buttons in which a press changes the size of a button
 *   MENU    anything that changes while the lesson menu slides away or back, measured on every frame with motion on
 *
 * A press that opens or adds something may grow its figure: mark the figure or the control with
 * data-grow="ok". Exits non-zero on any finding. Dev-only, like fit.js, and it shares its helpers.
 */

'use strict';

const path = require('path');
const { loadPlaywright, serve, open, routes, slideMenu } = require('./pw');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args.splice(i, 2)[1]; };
const WIDTHS = (opt('widths') || '390,1280').split(',').map(Number);
const SHARD = (opt('shard') || '1/1').split('/').map(Number);
const FILTER = args[0] || '';
const WORKERS = 8; // most of the time is spent waiting for frames
const seeded = '(function () { let n = 7; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; })()';

/* Runs in the page. */
function install() {
  const short = s => (s || '').trim().replace(/\s+/g, ' ').slice(0, 30);
  const frame = () => new Promise(r => requestAnimationFrame(() => setTimeout(r)));
  // Layout boxes, in page coordinates. Transforms do not move neighbours, so offset* leaves them out.
  const box = e => { const r = e.getBoundingClientRect(); return [r.left + scrollX, r.top + scrollY, r.width, r.height]; };
  const far = (a, b, i, by = 1) => Math.abs(a[i] - b[i]) > by;
  window.__kinds = () => {
    const seen = new Set(), out = [];
    for (const e of document.querySelectorAll('a,button,summary,input,select,[role=button],[tabindex="0"]')) {
      if (!e.checkVisibility() || e.closest('svg') || e.disabled) continue;
      const f = e.closest('[data-w]')?.dataset.w || '', k = `${f}|${e.parentElement.className}|${e.tagName}.${(e.className + '').split(' ')[0]}`;
      if (seen.has(k)) continue; seen.add(k); e.dataset.jk = out.length; out.push(k);
    }
    return out;
  };
  window.__around = i => { const e = document.querySelector(`[data-jk="${i}"]`); return e && [e, ...e.children, e.parentElement, e.parentElement.nextElementSibling, ...[...e.parentElement.children].slice(0, 12)].filter(Boolean).map(x => [x.offsetWidth ?? 0, x.offsetHeight ?? 0, ...(x.parentElement === e ? [] : [x.offsetLeft ?? 0, x.offsetTop ?? 0])].join()).join(';'); };
  // Heights of a figure's parts by position, to name the part that grew.
  const parts = fig => { const m = new Map(), go = (e, k, n) => { m.set(k, [e.offsetHeight ?? 0, e]); if (n) [...e.children].forEach((c, i) => go(c, `${k}.${i}`, n - 1)); }; go(fig, '', 7); return m; };
  const grew = (a, b) => { let at = ''; for (;;) { const next = [...b].find(([k, [h, e]]) => k.startsWith(`${at}.`) && !k.slice(at.length + 1).includes('.') && !e.matches('.kq-msg') && a.has(k) && Math.abs(a.get(k)[0] - h) > 1); if (!next) break; at = next[0]; } const own = e => (e.className?.split?.(' ')[0] ? `.${e.className.split(' ')[0]}` : e.tagName.toLowerCase()), e = b.get(at)[1]; return `${own(e.parentElement)}>${own(e)}`; };
  window.__press = async skip => {
    const out = new Map(), add = (kind, fig, what, by) => { const k = `${kind}  ${fig.dataset.w}${fig.dataset.d ? ':' + fig.dataset.d : ''}  ${what}`; if (!(out.get(k) >= Math.abs(by))) out.set(k, Math.round(Math.abs(by))); };
    for (const fig of document.querySelectorAll('main [data-w]')) {
      if (fig.parentElement.closest('[data-w]')) continue;
      for (let i = 0; i < Math.min(60, fig.querySelectorAll('button').length); i++) {
        const b = fig.querySelectorAll('button')[i];
        if (!b || b.disabled || !b.checkVisibility() || skip.includes(b.dataset.a)) continue;
        const before = parts(fig), grow = b.closest('[data-grow=ok],.bar .seg,.fcats,.kq-nav'), label = `"${short(b.textContent) || b.getAttribute('aria-label') || i}"`, cls = `${b.parentElement.className.split(' ')[0] || b.parentElement.tagName}>${b.className.split(' ')[0] || b.dataset.a || 'button'}`;
        const sibs = [...b.parentElement.children].filter(x => x.tagName === 'BUTTON'), tall = () => fig.offsetHeight - [...fig.querySelectorAll('.kq-msg')].filter(m => !m.closest('.dstk')).reduce((n, m) => n + m.offsetHeight, 0), h = tall(), at = box(b), were = sibs.map(box);
        b.click(); await frame();
        const now = tall();
        if (!grow && (now < h - 1 || now > h + 72)) add('HEIGHT', fig, `${cls} resizes ${grew(before, parts(fig))}`, now - h);
        if (!b.isConnected || !b.checkVisibility()) continue;
        const to = box(b);
        if (!grow && (far(at, to, 1) || far(at, to, 0))) add('MOVED', fig, cls, Math.max(Math.abs(at[1] - to[1]), Math.abs(at[0] - to[0])));
        sibs.forEach((s, k) => { if (s.isConnected && s.checkVisibility() && were[k][2]) { const n = box(s); if (far(were[k], n, 2, .6) || far(were[k], n, 3, .6)) add('SIZE', fig, cls, Math.max(Math.abs(were[k][2] - n[2]), Math.abs(were[k][3] - n[3]))); } });
      }
    }
    return [...out];
  };
}

(async () => {
  const browser = await loadPlaywright().chromium.launch(), server = await serve(ROOT), base = `http://127.0.0.1:${server.address().port}`;
  const jobs = [];
  for (const r of await routes(ROOT)) for (const w of WIDTHS) if (FILTER === 'netplus' ? !r.includes('.html') || r.startsWith('pages') : r.includes(FILTER)) jobs.push([r, w]);
  const queue = jobs.filter((_, i) => i % SHARD[1] === SHARD[0] - 1), found = new Map(), hovered = new Set(); let failed = 0;
  const note = (k, w, by) => { if (!found.has(k)) found.set(k, []); found.get(k).push(`${w}: ${by}px`); };
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    for (let job; (job = queue.shift());) {
      const [route, w] = job; let page;
      try {
        if (w > 900 && route !== 'index.html') {
          page = await open(browser, base, route, 'dark', { width: w, height: 900 }, seeded, undefined, true);
          await page.waitForTimeout(500);
          for (const press of ['.side .brand', '.top .menu']) for (const f of await slideMenu(page, press)) { const [, what, by] = f.match(/^(.*): (.*)$/); note(`MENU    ${route}  ${press}  ${what}`, w, by); }
          await page.close();
        }
        page = await open(browser, base, route, 'dark', { width: w, height: 900 }, seeded);
        await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
        await page.waitForFunction(() => [...document.querySelectorAll('main [data-w]')].every(x => x.firstElementChild), null, { timeout: 10000 });
        await page.waitForTimeout(150);
        await page.evaluate(install);
        // A phone has no pointer to hover with.
        if (w > 600) for (const [i, k] of (await page.evaluate(() => __kinds())).entries()) {
          if (hovered.has(k)) continue; // the same control on another page behaves the same
          hovered.add(k);
          const before = await page.evaluate(n => __around(n), i);
          await page.locator(`[data-jk="${i}"]`).hover({ timeout: 800, force: true }).catch(() => {});
          if (before !== await page.evaluate(n => __around(n), i)) note(`HOVER   ${route}  ${k}`, w, 1);
        }
        await page.mouse.move(0, 0);
        for (const [k, by] of await page.evaluate(s => __press(s), ['clear', 'reset'])) { const [kind, ...rest] = k.split('  '); note([kind.padEnd(6), route, ...rest].join('  '), w, by); };
      } catch (e) { failed++; console.log(`ERROR  ${route} at ${w}: ${e.message.split('\n')[0]}`); }
      await page?.close();
    }
  }));
  await browser.close(); server.close();
  for (const [k, v] of [...found].sort()) console.log(`${k}  [${v.join(', ')}]`);
  console.log(`\n${jobs.length} page views, ${found.size} findings${failed ? `, ${failed} pages did not open` : ''}`);
  process.exit(found.size || failed ? 1 : 0);
})();
