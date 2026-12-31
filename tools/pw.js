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

async function open(browser, base, route, theme, viewport, initScript, onError, fonts) {
  const page = await browser.newPage({ viewport });
  if (onError) {
    page.on('pageerror', e => onError(e.message));
    page.on('console', m => m.type() === 'error' && onError(`console: ${m.text()}`));
  }
  // Fonts come from Google; the tools run offline on the fallback stack, so results do not depend on the network.
  // fit.js measures text, so it asks for the real ones.
  if (!fonts) await page.route(/fonts\.(googleapis|gstatic)\.com/, r => r.fulfill({ contentType: 'text/css', body: '' }));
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

module.exports = { loadPlaywright, serve, open, ready, routes };
