'use strict';
/*
 * Shared helpers for the dev-only render tools (shot.js, snap.js): find
 * Playwright, serve a repo checkout, and open a route the way a user lands on it.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const { createRequire } = require('module');
const { execSync } = require('child_process');
const { pathToFileURL } = require('url');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', // ES modules — must not be text/plain
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm',
  '.ttf': 'font/ttf',
};

/* Try the normal require first, then the usual global install roots. */
function loadPlaywright() {
  const candidates = [];
  try {
    candidates.push(require.resolve('playwright'));
  } catch {}
  try {
    const globalRoot = execSync('npm root -g', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (globalRoot) candidates.push(path.join(globalRoot, 'playwright'));
  } catch {}
  candidates.push(
    '/opt/node22/lib/node_modules/playwright',
    '/usr/lib/node_modules/playwright',
    '/usr/local/lib/node_modules/playwright'
  );

  for (const c of candidates) {
    try {
      return createRequire(__filename)(c);
    } catch {}
  }

  console.error(
    'Could not find Playwright.\n\n' +
      'Install it globally:  npm i -g playwright\n\n' +
      'Do NOT run "playwright install" in the Claude Code web environment —\n' +
      'Chromium is already present at /opt/pw-browsers.'
  );
  process.exit(1);
}

function serve(root) {
  const server = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    const rel = urlPath === '/' ? '/index.html' : urlPath;
    const file = path.join(root, path.normalize(rel));

    // Never serve outside the repo.
    if (!file.startsWith(root)) {
      res.writeHead(403).end('forbidden');
      return;
    }
    fs.readFile(file, (err, buf) => {
      if (err) {
        res.writeHead(404).end('not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(file).toLowerCase()] || 'application/octet-stream' });
      res.end(buf);
    });
  });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve(server)));
}

/* Where a route lives: "home", "obj-1-7", "lab" are hash routes of netplus.html; "sc200.html#home" and "pages/az900.html" name their file. */
const urlFor = route => (route.includes('.html') ? `/${route}` : `/netplus.html#${route}`);

async function open(browser, base, route, theme, viewport, initScript, onError, motion) {
  // Tools measure and press at once, so they ask for reduced motion, which switches js/motion.js off. motion: true leaves it on.
  const page = await browser.newPage({ viewport, reducedMotion: motion ? 'no-preference' : 'reduce' });
  if (onError) {
    page.on('pageerror', e => onError(e.message));
    page.on('console', m => m.type() === 'error' && onError(`console: ${m.text()}`));
  }
  // Set the theme the way the app does, before its inline script reads it.
  await page.addInitScript(t => {
    try { if (!localStorage.getItem('csp-theme')) localStorage.setItem('csp-theme', t); } catch {}
  }, theme);
  if (initScript) await page.addInitScript(initScript);
  await page.goto(base + urlFor(route), { waitUntil: 'load' });
  await ready(page);
  return page;
}

/* The app shell says "Loading the course…" or "Loading…" until a page has rendered. */
const ready = page => page.waitForFunction(() => {
  if (document.querySelector('#rvw:empty')) return false; // Mixed review loads every lesson first
  const el = document.querySelector('#view > *, .page-main > *');
  return el && !/^\s*(\S+ study guide\s*)?Loading( the course)?…/.test(el.textContent);
}, null, { timeout: 15000 });

/* Every page of a checkout, read from the files so the list cannot go stale. */
async function routes(root) {
  const { CERTS } = await import(pathToFileURL(path.join(root, 'certs/index.js')).href);
  const pages = fs.readdirSync(path.join(root, 'pages')).filter(f => f.endsWith('.html') && !fs.readFileSync(path.join(root, 'pages', f), 'utf8').includes('http-equiv="refresh"')).map(f => `pages/${f}`);
  return ['index.html', ...CERTS.flatMap(c => {
    // Lessons that are not built share one placeholder page, so one of them is enough.
    const built = c.objectives.filter(o => c.lessons[o.id]), next = c.objectives.find(o => !c.lessons[o.id]);
    const list = [...built, ...(next ? [next] : [])].map(o => `obj-${o.id}`);
    return ['home', 'overview', ...(c.domainPages ? c.domains.map(d => `dom-${d.n}`) : []), ...list, ...c.practice.map(p => p.id)].map(r => (c === CERTS[0] ? r : `${c.page}#${r}`));
  }), ...pages];
}

/* Hides or brings back the lesson menu the way a reader does, and measures every frame. Needs a page with motion on.
   One calm movement means: the menu slides, the page glides along as one block, and nothing else changes. So no text wraps
   anew, no box changes size, the top bar stands still, and the page keeps its height and scroll position. Returns what broke. */
async function slideMenu(page, button) {
  return page.evaluate(async button => {
    const name = e => `${e.tagName.toLowerCase()}${typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : ''}`, root = document.documentElement;
    const seen = e => { const r = e.getBoundingClientRect(); return e.checkVisibility({ checkVisibilityCSS: true }) && r.width && r.bottom > 0 && r.top < innerHeight; };
    const pick = s => [...document.querySelectorAll(s)].filter(seen), view = pick('.view *').filter(e => !e.ownerSVGElement), bar = pick('.top,.top *,.jump').filter(e => !e.closest('.menu'));
    const at = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }, was = new Map([...view, ...bar].map(e => [e, at(e)]));
    const page0 = [scrollY, root.scrollHeight], out = new Map(), bad = (what, by) => out.set(what, Math.max(out.get(what) || 0, Math.round(by * 10) / 10)), xs = [];
    document.querySelector(button).click();
    const t0 = performance.now();
    for (let t = t0; t - t0 < 900;) {
      t = await new Promise(requestAnimationFrame);
      if (root.dataset.swap) bad('a picture of the old page fades over the new one', 1);
      if (scrollY !== page0[0]) bad('the page scrolls', Math.abs(scrollY - page0[0]));
      if (root.scrollHeight !== page0[1]) bad('the page changes height', Math.abs(root.scrollHeight - page0[1]));
      let x = null;
      for (const [e, [l, y, w, h]] of was) {
        if (!e.isConnected) { bad(`${name(e)} is drawn again`, 1); continue; }
        const n = at(e), still = bar.includes(e);
        const size = Math.max(Math.abs(n[2] - w), Math.abs(n[3] - h)), up = Math.abs(n[1] - y), dx = n[0] - l;
        if (size > .6) bad(`${name(e)} changes size`, size);
        if (up > .6) bad(`${name(e)} moves up or down`, up);
        if (still) { if (Math.abs(dx) > .6) bad(`${name(e)} in the top bar moves`, Math.abs(dx)); }
        else if (x === null) x = dx; else if (Math.abs(dx - x) > .6) bad(`${name(e)} moves apart from the page`, Math.abs(dx - x));
      }
      xs.push([t - t0, x ?? 0]);
    }
    // The glide: one way only, without a jump, and neither abrupt nor slow.
    const end = xs.at(-1)[1], dir = Math.sign(end), began = xs.find(([, x]) => Math.abs(x) > .5), done = xs.find(([, x]) => Math.abs(x - end) < .5);
    if (!dir) bad('the page does not use the room', 1);
    else {
      const took = done[0] - began[0];
      if (took < 150 || took > 600) bad('the glide takes too short or too long, in ms', took);
      for (let i = 1; i < xs.length; i++) { const step = (xs[i][1] - xs[i - 1][1]) * dir, dt = xs[i][0] - xs[i - 1][0]; if (step < -.6) bad('the page glides back', -step); if (step > Math.abs(end) * Math.max(.3, dt / took * 3)) bad('the page jumps', step); }
    }
    return [...out].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`);
  }, button);
}

/* Goes through every lab, exercise or question that `press` names (buttons, or one <select>) the way a reader does, and measures
   every frame. What stays on the page from one to the next (`stay`) must keep its place and size. Needs a page with motion on. */
async function switchOver(page, press, stay) {
  return page.evaluate(async ([press, stay]) => {
    const out = new Map(), bad = (what, by) => { if (by > .6) out.set(what, Math.max(out.get(what) || 0, Math.round(by * 10) / 10)); };
    const list = document.querySelector(`select${press}`), all = () => (list ? [...list.options] : [...document.querySelectorAll(press)]), n = all().length;
    const see = () => stay.split(',').concat('.top .tbtn').flatMap(s => [...document.querySelectorAll(s)].filter(e => e.checkVisibility({ checkVisibilityCSS: true })).map((e, i) => { const r = e.getBoundingClientRect(); return [`${s} ${i + 1}`, [r.left, r.top, r.width, r.height]]; }));
    const was = new Map(see()), y = scrollY, order = [...all().keys()].reverse().concat(Math.floor(n / 2), 0);
    if (n < 2) bad('there is nothing to switch to', 1);
    for (const i of order) {
      if (list) { list.selectedIndex = i; list.dispatchEvent(new Event('change', { bubbles: true })); } else all()[i].click();
      for (const t0 = performance.now(); performance.now() - t0 < (n > 12 ? 50 : 320);) {
        await new Promise(requestAnimationFrame);
        const now = new Map(see()); bad('the page scrolls', Math.abs(scrollY - y));
        for (const [k, [l, t, w, h]] of was) { const r = now.get(k); if (!r) bad(`${k} goes away`, 1); else { bad(`${k} moves`, Math.max(Math.abs(r[0] - l), Math.abs(r[1] - t))); bad(`${k} changes size`, Math.max(Math.abs(r[2] - w), Math.abs(r[3] - h))); } }
        for (const k of now.keys()) if (!was.has(k)) bad(`${k} appears`, 1);
      }
    }
    return [...out].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`);
  }, [press, stay]);
}

/* Presses the menu's row for the page on show and looks at every frame: only the inside of the page may change, in one step.
   The window doesn't fade, the menu and the top bar stand still, and no empty or half-loaded page shows. Needs motion on. */
async function goBack(page) {
  return page.evaluate(async () => {
    const out = new Map(), bad = (what, by) => out.set(what, Math.max(out.get(what) || 0, Math.round(by * 10) / 10)), root = document.documentElement;
    const text = () => (document.querySelector('.view,.page-main>:not([hidden])')?.innerText || '').trim();
    const frame = () => [...document.querySelectorAll('.side .nav>*,.side .nav a,.top>*')].filter(e => e.offsetWidth).map(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    const was = frame(); let y = scrollY;
    document.querySelector('.side .nav a.on').click();
    for (const t0 = performance.now(); performance.now() - t0 < 900;) {
      await new Promise(requestAnimationFrame);
      if (root.dataset.swap) bad('the whole window fades', 1);
      if (text().length < 40 || /^Loading/.test(text())) bad('an empty page shows', 1);
      if (scrollY > y + 1) bad('the page scrolls down on its way up', scrollY - y);
      y = scrollY;
      const now = frame(); if (now.length !== was.length) bad('the menu or the top bar changes', 1);
      else now.forEach((r, i) => { const by = Math.max(...r.map((n, k) => Math.abs(n - was[i][k]))); if (by > .6) bad('the menu or the top bar moves', by); });
    }
    if (scrollY) bad('the page is not at its top', scrollY);
    return [...out].map(([k, v]) => `${k}: ${v}`);
  });
}

module.exports = { loadPlaywright, serve, open, ready, routes, slideMenu, switchOver, goBack };
