#!/usr/bin/env node
/*
 * tools/fit.js — find components that fall out of their boxes.
 *
 *   node tools/fit.js [filter] [--widths 360,768] [--shots dir] [--shard 1/2]
 *
 * Opens every page at several widths, clicks through every tab, step and choice of every
 * figure, and measures what is on screen after each click. It reports:
 *
 *   EDGE   two boxes that cross each other's edge, instead of one holding the other or both standing apart
 *   SPILL  text or a box that sticks out of the box it is in
 *   TEXT   text that crosses the edge of a box in a drawing, has a line through it, or overlaps other text
 *   CUT    text that is cut off by its box or by the edge of a drawing
 *   WIDE   a page that scrolls sideways
 *
 * Mark something that crosses an edge on purpose with data-fit="ok", on it or around it, and say why
 * beside it. Exits non-zero on any finding. --shots saves a picture of each figure with a finding.
 * Dev-only, like smoke.js.
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { loadPlaywright, serve, open, routes } = require('./pw');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const opt = name => { const i = args.indexOf(`--${name}`); return i < 0 ? null : args.splice(i, 2)[1]; };
const SHOTS = opt('shots'), SHARD = (opt('shard') || '1/1').split('/').map(Number);
// 1440w is a wide screen with the lesson menu hidden, which gives figures the most room.
const WIDTHS = (opt('widths') || '360,768,1100,1440,1440w').split(',');
const FILTER = args[0] || '';
const WORKERS = 4;

/* Quizzes and cards shuffle. The same order every time makes a finding repeat until it is fixed. */
const fixed = 'function () { let n = 7; Math.random = () => (n = n * 16807 % 2147483647) / 2147483647; }';

/* Runs in the page. __fit(root) returns the findings under root as { kind, what, at }. */
function install() {
  const alpha = c => { if (!c || c === 'none' || c === 'transparent') return 0; const m = c.match(/^rgba\(.*,\s*([\d.]+)\)$/) || c.match(/\/\s*([\d.]+)\)$/); return m ? +m[1] : 1; };
  const short = s => s.trim().replace(/\s+/g, ' ').slice(0, 40);
  const name = e => { const c = (e.getAttribute('class') || '').split(' ')[0], t = short(e.textContent || ''); return `<${e.tagName.toLowerCase()}${c ? '.' + c : ''}>${t ? ` "${t}"` : ''}`; };
  const rect = r => ({ l: r.left, t: r.top, r: r.right, b: r.bottom });
  const over = (a, b) => [Math.min(a.r, b.r) - Math.max(a.l, b.l), Math.min(a.b, b.b) - Math.max(a.t, b.t)];
  const holds = (a, b, g) => b.l >= a.l - g && b.r <= a.r + g && b.t >= a.t - g && b.b <= a.b + g;
  const crosses = (a, b, g) => { const [x, y] = over(a, b); return x > g && y > g && !holds(a, b, 1.5) && !holds(b, a, 1.5); };
  const cut = (r, c) => ({ l: Math.max(r.l, c.l), t: Math.max(r.t, c.t), r: Math.min(r.r, c.r), b: Math.min(r.b, c.b) });

  window.__fit = root => {
    const out = new Map(), add = (kind, el, what) => { const f = el.closest('[data-w]'), at = f ? `${f.dataset.w}${f.dataset.d ? ':' + f.dataset.d : ''}` : el.closest('[id]')?.id || ''; out.set(`${kind}|${at}|${what}`, { kind, at, what }); };
    const styles = new Map(), css = e => styles.get(e) || (styles.set(e, getComputedStyle(e)), styles.get(e));
    const shown = e => e.checkVisibility({ checkVisibilityCSS: true, checkOpacity: true }) && !e.closest('[data-fit=ok]') && !e.closest('.sr');
    // What a scrolling or clipping ancestor leaves in view. A sticky or fixed layer floats over the page on purpose.
    const clips = new Map();
    const clip = e => {
      if (!e || e === document.documentElement) return { box: { l: -1e6, t: -1e6, r: 1e6, b: 1e6 }, layer: null };
      if (clips.has(e)) return clips.get(e);
      const up = clip(e.parentElement), s = css(e), out = { ...up };
      if (/fixed|sticky/.test(s.position) || e.dataset.layer || s.backfaceVisibility === 'hidden') out.layer = e; // data-layer: a list that opens over the page; and the two faces of a flashcard share one place
      if (!(e instanceof SVGElement) && s.display !== 'inline') {
        const r = rect(e.getBoundingClientRect()), x = s.overflowX !== 'visible', y = s.overflowY !== 'visible';
        out.box = cut(up.box, { l: x ? r.l : -1e6, r: x ? r.r : 1e6, t: y ? r.t : -1e6, b: y ? r.b : 1e6 });
      }
      clips.set(e, out); return out;
    };

    const boxes = [], texts = [];
    for (const e of root.querySelectorAll('*')) {
      if (e.closest('defs,option,select,script,style')) continue;
      const svg = e.ownerSVGElement;
      if (svg ? !/^(rect|circle|ellipse)$/.test(e.tagName) : e instanceof SVGElement) continue;
      const s = css(e);
      if (!svg && s.display === 'inline') continue;
      const line = svg ? alpha(s.stroke) * (parseFloat(s.strokeWidth) > 0) : ['Top', 'Right', 'Bottom', 'Left'].every(k => parseFloat(s[`border${k}Width`]) && alpha(s[`border${k}Color`]) > .05) ? 1 : 0;
      const fill = alpha(svg ? s.fill : s.backgroundColor);
      if (line < .05 && fill < .05 && s.backgroundImage === 'none' || !shown(e)) continue;
      const full = rect(e.getBoundingClientRect()), c = clip(svg ? svg : e.parentElement), r = cut(full, c.box);
      if (r.r - r.l < 9 || r.b - r.t < 9) continue; // dots, bars and rules are not boxes
      boxes.push({ e, r, full, svg, layer: c.layer || (/fixed|sticky/.test(s.position) || e.dataset.layer ? e : null), fill });
    }
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const p = n.parentElement;
      if (!n.data.trim() || p.closest('script,style,option,select,title,desc,defs') || !shown(p)) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const svg = p.ownerSVGElement, m = svg && p.getScreenCTM(), size = parseFloat(css(p).fontSize) * (m ? Math.hypot(m.a, m.b) : 1), c = clip(svg || p);
      for (const q of range.getClientRects()) {
        if (q.width < 2 || q.height < 2) continue;
        const k = Math.max(0, (q.height - size * .8) / 2), r = { l: q.left, r: q.right, t: q.top + k, b: q.bottom - k };
        texts.push({ n, e: p, r, svg, s: `"${short(n.data)}"`, c, layer: c.layer });
      }
    }

    // Boxes against boxes: sorted by left edge, so each is compared only with the ones it can reach.
    boxes.sort((a, b) => a.r.l - b.r.l);
    for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length && boxes[j].r.l < boxes[i].r.r; j++) {
      const a = boxes[i], b = boxes[j];
      if (a.layer !== b.layer || !crosses(a.r, b.r, 2)) continue;
      const kin = a.e.contains(b.e) ? [b, a] : b.e.contains(a.e) ? [a, b] : null;
      if (kin) add('SPILL', kin[0].e, `${name(kin[0].e)} sticks out of ${name(kin[1].e).split(' "')[0]}`);
      else add('EDGE', a.e, `${name(a.e)} crosses ${name(b.e)}${a.svg ? ` at ${[a, b].map(x => `${Math.round(x.r.r - x.r.l)}x${Math.round(x.r.b - x.r.t)}`).join(' and ')}` : ''}`);
    }
    for (const t of texts) {
      if (t.svg) {
        const v = rect(t.svg.getBoundingClientRect());
        if (!holds(v, t.r, 1.5)) add('CUT', t.svg, `${t.s} runs past the edge of the drawing`);
        // A box drawn later covers an earlier one, so only the edges that still show count.
        for (const b of boxes) if (b.svg === t.svg && crosses(t.r, b.r, 1.5)) {
          const under = boxes.some(o => o !== b && o.svg === t.svg && o.fill > .9 && holds(o.r, t.r, 1) && b.e.compareDocumentPosition(o.e) & 4 && o.e.compareDocumentPosition(t.e) & 4);
          if (!under) add('TEXT', t.svg, `${t.s} crosses the edge of a ${Math.round(b.r.r - b.r.l)}x${Math.round(b.r.b - b.r.t)} box`);
        }
        for (const line of t.svg.querySelectorAll('line')) {
          const m = line.getScreenCTM(), at = (x, y) => [m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f], [x1, y1] = at(line.x1.baseVal.value, line.y1.baseVal.value), [x2, y2] = at(line.x2.baseVal.value, line.y2.baseVal.value);
          if (!shown(line) || alpha(css(line).stroke) < .05) continue;
          let inside = 0; for (let k = 0; k <= 200; k++) { const x = x1 + (x2 - x1) * k / 200, y = y1 + (y2 - y1) * k / 200; if (x > t.r.l + 1 && x < t.r.r - 1 && y > t.r.t + 1 && y < t.r.b - 1) inside++; }
          if (inside && !boxes.some(o => o.svg === t.svg && o.fill > .9 && holds(o.r, t.r, 1) && line.compareDocumentPosition(o.e) & 4)) add('TEXT', t.svg, `${t.s} has a line through it`);
        }
        continue;
      }
      for (let x = t.e; x && x !== root.parentElement; x = x.parentElement) {
        const s = css(x); if (s.display === 'inline' || s.display === 'contents') continue;
        const r = rect(x.getBoundingClientRect()), dx = Math.max(t.r.r - r.r, r.l - t.r.l), dy = Math.max(t.r.b - r.b, r.t - t.r.t);
        if (/auto|scroll/.test(s.overflowX + s.overflowY)) break;
        const cutX = /hidden|clip/.test(s.overflowX) && dx > 1.5 && s.textOverflow !== 'ellipsis', cutY = /hidden|clip/.test(s.overflowY) && dy > 2;
        if (cutX || cutY) { add('CUT', x, `${t.s} is cut off by ${name(x).split(' "')[0]}`); break; }
        if (/hidden|clip/.test(s.overflowX)) break;
        if ((dx > 1.5 || dy > 2) && boxes.some(b => b.e === x)) { add('SPILL', x, `${t.s} sticks out of ${name(x).split(' "')[0]}`); break; }
        if (/absolute|fixed/.test(s.position)) break;
      }
    }
    texts.sort((a, b) => a.r.l - b.r.l);
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length && texts[j].r.l < texts[i].r.r; j++) {
      const a = texts[i], b = texts[j]; if (a.layer !== b.layer || a.n === b.n) continue;
      const p = cut(a.r, a.c.box), q = cut(b.r, b.c.box), [x, y] = over(p, q);
      if (x > 2 && y > 2) add('TEXT', a.e, `${a.s} overlaps ${b.s}`);
    }
    return [...out.values()];
  };

  // Every state a reader can reach in one figure with one click each, in order.
  window.__fitAll = async (skip) => {
    const all = [], note = (state, list) => { for (const f of list) if (!all.some(a => a.kind === f.kind && a.at === f.at && a.what === f.what)) all.push({ ...f, state }); };
    const frame = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const main = document.querySelector('main') || document.body;
    note('as it opens', __fit(document.body));
    main.querySelectorAll('details').forEach(d => { d.open = true; });
    await frame(); note('details open', __fit(main));
    if (document.documentElement.scrollWidth > innerWidth + 1) all.push({ kind: 'WIDE', at: 'page', what: `${document.documentElement.scrollWidth}px in a ${innerWidth}px window`, state: '' });
    // Practice questions and simulations open from cards, and a simulation's devices open windows.
    for (let i = 0; i < main.querySelectorAll('.pbq-card').length; i++) {
      const id = main.querySelectorAll('.pbq-card')[i].dataset.id;
      main.querySelectorAll('.pbq-card')[i].click(); await frame(); await frame(); note(id, __fit(main).map(f => ({ ...f, at: id })));
      for (let k = 0; k < main.querySelectorAll('.sim-node.click').length; k++) {
        main.querySelectorAll('.sim-node.click')[k].dispatchEvent(new MouseEvent('click')); await frame();
        for (const [j] of [...main.querySelectorAll('.sim-win .sim-tabs button')].entries()) { main.querySelectorAll('.sim-win .sim-tabs button')[j].click(); await frame(); note(`${id}, window ${k + 1}`, [...main.querySelectorAll('.sim-win')].flatMap(w => __fit(w)).map(f => ({ ...f, at: id }))); }
        main.querySelectorAll('.sim-win .sim-x').forEach(b => b.click());
      }
      main.querySelector('[data-a=check]')?.click(); await frame(); await frame(); await frame(); note(`${id}, checked`, __fit(main).map(f => ({ ...f, at: id })));
      const back = [...main.querySelectorAll('button,a')].find(b => /All PBQs/.test(b.textContent)); if (!back) break;
      back.click(); await frame(); await frame();
    }
    for (const fig of main.querySelectorAll('[data-w]')) {
      if (fig.parentElement.closest('[data-w]')) continue;
      const n = Math.min(60, fig.querySelectorAll('button').length);
      for (let i = 0; i < n; i++) {
        const b = fig.querySelectorAll('button')[i];
        if (!b || b.disabled || !b.checkVisibility() || skip.includes(b.dataset.a)) continue;
        const label = short(b.textContent) || b.getAttribute('aria-label') || String(i);
        b.click(); await frame(); note(`after "${label}"`, __fit(fig));
      }
    }
    // Quiz answers, exam starts and other choices outside the figures.
    const loose = () => [...main.querySelectorAll('button')].filter(b => !b.closest('[data-w],nav') && b.checkVisibility() && !b.disabled), here = location.href;
    // A page with several labs shows one at a time, so each is opened and clicked through.
    for (const lab of main.querySelectorAll('[data-lab]').length ? [...main.querySelectorAll('[data-lab]')] : [null]) { lab?.click(); await frame();
    for (let i = 0; i < Math.min(lab ? 40 : 25, loose().length) && location.href === here; i++) {
      const b = loose()[i], label = short(b.textContent) || b.getAttribute('aria-label') || String(i);
      if (skip.includes(b.dataset.a) || (lab && b.dataset.lab)) continue;
      b.click(); await frame(); await frame(); note(`after "${label}"`, __fit(main));
    } }
    return all;
  };
}

(async () => {
  const browser = await loadPlaywright().chromium.launch(), server = await serve(ROOT), base = `http://127.0.0.1:${server.address().port}`;
  const jobs = [];
  for (const r of await routes(ROOT)) for (const w of WIDTHS) if (r.includes(FILTER)) jobs.push([r, w]);
  const queue = jobs.filter((_, i) => i % SHARD[1] === SHARD[0] - 1), found = new Map(); let failed = 0, noted = false;
  if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
  await Promise.all(Array.from({ length: WORKERS }, async () => {
    for (let job; (job = queue.shift());) {
      const [route, w] = job, width = parseInt(w, 10);
      let page;
      try {
        page = await open(browser, base, route, 'light', { width, height: 900 }, w.endsWith('w') ? `(${fixed})();try { localStorage.setItem('csp-menu', 'closed'); } catch {}` : `(${fixed})()`);
        const real = await page.evaluate(async () => { await document.fonts.ready; const f = [...document.fonts].filter(f => /^\W?Geist/.test(f.family)); return !f.length || f.some(x => x.status === 'loaded'); });
        if (!real && !noted) { noted = true; console.log('Note: Geist did not load, so text is measured in a fallback font and results can differ from what readers see.'); }
        await page.addStyleTag({ content: '*,*::before,*::after{transition:none!important;animation:none!important}' });
        await page.waitForFunction(() => [...document.querySelectorAll('main [data-w]')].every(x => x.firstElementChild), null, { timeout: 10000 });
        await page.waitForTimeout(150);
        await page.evaluate(install);
        const list = await page.evaluate(s => __fitAll(s), ['clear', 'reset']);
        for (const f of list) { const k = `${f.kind}  ${route}  ${f.at}  ${f.what.replace(/\b\d+x\d+\b/g, 'WxH')}`; if (!found.has(k)) found.set(k, { w: [], state: f.state }); found.get(k).w.push(w); }
        if (SHOTS) for (const at of new Set(list.map(f => f.at))) {
          const [k, d] = at.split(':'), el = page.locator(d ? `[data-w="${k}"][data-d="${d}"]` : `[data-w="${k}"]`).first();
          if (await el.count()) await el.screenshot({ path: path.join(SHOTS, `${route.replace(/\W+/g, '_')}-${at.replace(/\W+/g, '_')}-${w}.png`) }).catch(() => {});
        }
      } catch (e) { failed++; console.log(`ERROR  ${route} at ${w}: ${e.message.split('\n')[0]}`); }
      await page?.close();
    }
  }));
  await browser.close(); server.close();
  for (const [k, v] of [...found].sort()) console.log(`${k}  [${v.w.join(' ')}] ${v.state}`);
  console.log(`\n${jobs.length} page views, ${found.size} findings${failed ? `, ${failed} pages did not open` : ''}`);
  process.exit(found.size || failed ? 1 : 0);
})();
