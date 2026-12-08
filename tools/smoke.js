#!/usr/bin/env node
/*
 * tools/smoke.js — click through every interactive component and the router.
 *
 *   node tools/smoke.js [--root <checkout>]
 *
 * Each scenario opens a route, acts the way a student would, and asserts the
 * observable result (a class, a counter, the URL). /api/explain is stubbed, so
 * nothing leaves the machine. Exits non-zero on the first failing scenario in
 * each route, or on any page error. Dev-only, like shot.js and snap.js.
 */

'use strict';

const path = require('path');
const { loadPlaywright, serve, open } = require('./pw');

const assert = (ok, msg) => { if (!ok) throw new Error(msg); };
const hash = page => page.evaluate(() => location.hash);
const loaded = page => page.waitForFunction(() => {
  const el = document.querySelector('#content-area');
  return el && el.children.length && !el.querySelector('.skeleton-loading');
});
const routeIs = async (page, route) => {
  await page.waitForFunction(r => location.hash === `#/${r}`, route);
  await loaded(page);
};

/* Open whatever hides an element (a closed accordion, an inactive day tab) the way a student would. */
async function reveal(page, selector) {
  await page.evaluate(sel => {
    const el = document.querySelector(sel);
    for (let n = el; n; n = n.parentElement) {
      if (n.classList.contains('accordion-body') && !n.classList.contains('open')) n.previousElementSibling.click();
      if (n.classList.contains('cram-day-panel') && !n.classList.contains('active')) {
        const group = n.closest('.cram-day-group');
        const i = [...group.querySelectorAll(':scope > .cram-day-panel')].indexOf(n);
        group.querySelectorAll('.cram-day-btn')[i].click();
      }
    }
  }, selector);
}

/* Click the first unmatched item, then the target it belongs to. */
async function matchOnePair(page, game) {
  const g = page.locator(game);
  const item = g.locator('.match-item').first();
  const id = await item.getAttribute('data-match');
  await item.click();
  await g.locator(`.match-target[data-id="${id}"]`).click();
  assert(await item.evaluate(e => e.classList.contains('matched')), `${game}: correct pair did not match`);
  assert(/^1 \//.test(await g.locator('.match-score').textContent()), `${game}: score did not reach 1`);
}

/* Generate several scenarios; the revealed answers must always grade as all correct. */
async function generatedScenariosGrade(page, id) {
  const q = page.locator(`.pbq[data-pbq="${id}"]`);
  for (let i = 0; i < 5; i++) {
    const before = await q.locator('[data-gen="explain"]').innerHTML();
    await q.locator('.pbq-new').click();
    assert(await q.locator('[data-gen="explain"]').innerHTML() !== before, `${id}: explanation not regenerated`);
    await q.locator('.pbq-reveal').click();
    await q.locator('.pbq-check').click();
    const result = await q.locator('.pbq-result').textContent();
    assert(/^All /.test(result), `${id} scenario ${i + 1}: ${result}`);
  }
}

const SCENARIOS = {
  'netplus/domain5/obj-5-5': [
    ['a jump into a collapsed deep dive opens it first', async p => {
      const deep = p.locator('details.deep-dive').first();
      assert(!(await deep.evaluate(d => d.open)), 'deep dive starts open');
      await deep.evaluate(d => { d.lastElementChild.id = 'smoke-deep-target'; });
      await p.evaluate(() => { location.hash = '#/netplus/domain5/obj-5-5#smoke-deep-target'; });
      await p.waitForFunction(() => document.querySelector('details.deep-dive').open, null, { timeout: 2000 })
        .catch(() => { throw new Error('deep dive stayed closed'); });
      await p.waitForTimeout(900);
      const top = await p.evaluate(() => document.getElementById('smoke-deep-target').getBoundingClientRect().top);
      assert(top >= 52 && top < 400, `target not scrolled into view (top ${top})`);
    }],
  ],
  home: [
    ['cert card opens the Net+ overview', async p => {
      await p.click('.cert-home-card[data-cert="netplus"]');
      await routeIs(p, 'netplus/overview');
    }],
  ],
  'netplus/overview': [
    ['domain rail picks a domain and its objectives', async p => {
      const seg = p.locator('.domain-rail-seg[data-domain="2"]');
      await seg.click();
      assert(await seg.getAttribute('aria-selected') === 'true', 'segment not selected');
      assert(await p.locator('#domain-rail-2').isVisible(), 'domain 2 panel not shown');
      assert(await p.locator('#domain-rail-5').isHidden(), 'previous panel still shown');
      await seg.press('ArrowRight');
      assert(await p.locator('.domain-rail').getAttribute('data-active') === '3', 'arrow key did not move the pick');
      const link = p.locator('#domain-rail-3 .inline-nav').first();
      const target = await link.getAttribute('data-path');
      await link.click();
      await routeIs(p, target);
    }],
    ['quicknav card navigates', async p => {
      const card = p.locator('.quicknav-card[data-path]').first();
      const target = await card.getAttribute('data-path');
      await card.click();
      await routeIs(p, target);
    }],
  ],
  'netplus/study-plans': [
    ['toggle group switches panel', async p => {
      const btn = p.locator('.toggle-group .toggle-btn:not(.active)').first();
      const target = await btn.getAttribute('data-target');
      await btn.click();
      assert(await p.locator(`#${target}`).evaluate(e => e.classList.contains('active')), 'toggle panel did not activate');
      await p.locator(`.toggle-btn[data-target="${target}"]`).press('ArrowRight');
      const next = p.locator('.toggle-group .toggle-btn.active');
      assert(await next.getAttribute('data-target') !== target, 'arrow key did not move the pick');
      const box = await next.boundingBox();
      await p.waitForTimeout(500);
      const settled = await p.locator('.toggle-pill').boundingBox();
      assert(Math.abs(settled.x - box.x) < 2 && Math.abs(settled.width - box.width) < 2, 'pill did not settle on the active tab');
    }],
    ['inline nav link navigates', async p => {
      const link = p.locator('.inline-nav[data-path]:visible').first();
      const target = await link.getAttribute('data-path');
      await link.click();
      await routeIs(p, target);
    }],
  ],
  'netplus/domain1/obj-1-1': [
    ['back and forward return to where the reader left each page', async p => {
      await p.evaluate(() => window.scrollTo({ top: 1200, behavior: 'instant' }));
      await p.waitForTimeout(300);
      /* Click without scrolling to the button, so the saved position is the one set above. */
      await p.evaluate(() => document.querySelector('.obj-nav-next').click());
      await routeIs(p, 'netplus/domain1/obj-1-2');
      assert(await p.evaluate(() => scrollY) === 0, 'new page did not open at its top');
      await p.evaluate(() => window.scrollTo({ top: 700, behavior: 'instant' }));
      await p.waitForTimeout(300);
      await p.goBack();
      await routeIs(p, 'netplus/domain1/obj-1-1');
      assert(Math.abs(await p.evaluate(() => scrollY) - 1200) < 2, 'back did not restore the scroll position');
      await p.goForward();
      await routeIs(p, 'netplus/domain1/obj-1-2');
      assert(Math.abs(await p.evaluate(() => scrollY) - 700) < 2, 'forward did not restore the scroll position');
    }],
    ['mobile drawer scrolls itself, locks the page, and closes on Escape', async p => {
      await p.setViewportSize({ width: 390, height: 700 });
      await p.evaluate(() => window.scrollTo({ top: 600, behavior: 'instant' }));
      const sidebar = p.locator('.sidebar');
      /* The layout switch reaches the page through a media-query change event, so wait for it. */
      await p.waitForFunction(() => document.querySelector('.sidebar').inert, null, { timeout: 2000 })
        .catch(() => { throw new Error('closed drawer links are still tabbable'); });
      await p.click('#hamburger');
      assert(await p.getAttribute('#hamburger', 'aria-expanded') === 'true', 'hamburger does not report the drawer open');
      await p.waitForTimeout(350);
      await p.mouse.move(100, 400);
      for (let i = 0; i < 10; i++) await p.mouse.wheel(0, 300);
      await p.waitForTimeout(400);
      assert(await sidebar.evaluate(e => e.scrollTop) > 0, 'drawer did not scroll');
      assert(await p.evaluate(() => scrollY) === 600, 'page scrolled behind the open drawer');
      await p.keyboard.press('Escape');
      assert(!(await sidebar.evaluate(e => e.classList.contains('open'))), 'Escape did not close the drawer');
      assert(await p.evaluate(() => document.activeElement.id) === 'hamburger', 'focus did not return to the menu button');
    }],
    ['OSI card expands', async p => {
      const card = p.locator('.osi-flip-card').first();
      await card.click();
      assert(await card.getAttribute('aria-expanded') === 'true', 'osi card did not expand');
    }],
    ['matching game pairs', p => matchOnePair(p, '.matching-game')],
  ],
  'netplus/domain1/obj-1-2': [
    ['IDS/IPS card flips', async p => {
      const card = p.locator('.ids-ips-flip-card').first();
      await card.click();
      assert(await card.evaluate(e => e.classList.contains('is-flipped')), 'ids-ips card did not flip');
    }],
  ],
  'netplus/domain1/obj-1-4': [
    ['flashcard deck advances and flips', async p => {
      const deck = p.locator('.flashcard-deck').first();
      await deck.locator('.next-btn').click();
      assert(/^2 \//.test(await deck.locator('.card-counter').textContent()), 'deck counter did not advance');
      const card = deck.locator('.flashcard:not(.is-under):visible');
      await card.click();
      assert(await card.evaluate(e => e.classList.contains('flipped')), 'flashcard did not flip');
    }],
    ['flashcard drag right sorts it as known, left sends it back', async p => {
      const deck = p.locator('.flashcard-deck').first();
      const total = Number((await deck.locator('.card-counter').textContent()).split('/')[1]);
      await deck.scrollIntoViewIfNeeded();
      const drag = async dx => {
        const box = await deck.locator('.flashcard:not(.is-under):visible').boundingBox();
        const y = box.y + box.height / 2, x = box.x + box.width / 2;
        await p.mouse.move(x, y);
        await p.mouse.down();
        for (let i = 1; i <= 8; i++) await p.mouse.move(x + (dx * i) / 8, y);
        await p.mouse.up();
        await p.waitForTimeout(500);
      };
      await drag(200);
      assert(new RegExp(`Known 1 of ${total}`).test(await deck.locator('.deck-tally').textContent()), 'right drag did not mark known');
      assert(new RegExp(`/ ${total - 1}$`).test(await deck.locator('.card-counter').textContent()), 'known card stayed in the queue');
      const first = await deck.locator('.flashcard:not(.is-under):visible .flashcard-front').textContent();
      await drag(-200);
      assert(new RegExp(`/ ${total - 1}$`).test(await deck.locator('.card-counter').textContent()), 'again card left the queue');
      assert(await deck.locator('.flashcard:not(.is-under):visible .flashcard-front').textContent() !== first, 'again card did not move to the back');
      await drag(40);
      assert(/Known 1 /.test(await deck.locator('.deck-tally').textContent()), 'short drag sorted the card');
    }],
    ['protocol reference row flips', async p => {
      const row = p.locator('.protocol-ref-row').first();
      await row.click();
      assert(await row.getAttribute('aria-expanded') === 'true', 'protocol row did not flip');
    }],
  ],
  'netplus/domain1/obj-1-6': [
    ['architecture card flips', async p => {
      const card = p.locator('.arch-flip-card').first();
      await card.click();
      assert(await card.getAttribute('aria-pressed') === 'true', 'arch card did not flip');
    }],
  ],
  'netplus/domain1/obj-1-7': [
    ['binary bit toggles the total', async p => {
      await reveal(p, '#bit-grid');
      const before = await p.locator('#bit-total').textContent();
      await p.locator('#bit-grid .binary-bit-cell').first().click();
      assert(await p.locator('#bit-total').textContent() !== before, 'bit total did not change');
    }],
    ['guided subnetting checks and reveals', async p => {
      await p.locator('#subnet-guide .sg-method-btn').first().click();
      assert(await p.locator('#sg-body').isVisible(), 'guide body did not open');
      await p.click('#sg-check-btn');
      assert(/correct/.test(await p.locator('#sg-summary').textContent()), 'check produced no summary');
      await p.click('#sg-reveal-btn');
      assert(await p.locator('.sg-input-revealed').count() > 0, 'reveal filled no answers');
    }],
    ['accordion opens and survives a reload', async p => {
      const header = p.locator('.accordion-header').first();
      await header.click();
      assert(await header.evaluate(e => e.classList.contains('open')), 'accordion did not open');
      await p.reload();
      await loaded(p);
      assert(await p.locator('.accordion-header').first().evaluate(e => e.classList.contains('open')), 'accordion state did not persist');
    }],
    ['footer next goes to the next objective', async p => {
      await p.click('.obj-nav-next');
      await routeIs(p, 'netplus/domain1/obj-1-8');
      await p.goBack();
      await routeIs(p, 'netplus/domain1/obj-1-7');
    }],
    ['sidebar highlight sits on the active link and follows it', async p => {
      const onActive = () => p.evaluate(() => new Promise(res => setTimeout(() => {
        const hl = document.querySelector('.sidebar-hl.is-on');
        const a = document.querySelector('.sidebar .obj-link.active');
        if (!hl || !a) return res(false);
        const h = hl.getBoundingClientRect(), r = a.getBoundingClientRect();
        res(Math.abs(h.top - r.top) < 2 && Math.abs(h.height - r.height) < 2);
      }, 700)));
      assert(await onActive(), 'highlight not on the active link');
      await p.click('.sidebar .obj-link[data-path="netplus/domain1/obj-1-3"]');
      await routeIs(p, 'netplus/domain1/obj-1-3');
      assert(await onActive(), 'highlight did not follow to the new link');
      await p.goBack();
      await routeIs(p, 'netplus/domain1/obj-1-7');
    }],
    ['breadcrumb and domain sub-nav are injected', async p => {
      assert(await p.locator('#breadcrumb').count() === 1, 'no breadcrumb');
      assert(/Domain 1: Networking Concepts/.test(await p.locator('#breadcrumb').textContent()), 'breadcrumb lost the domain title');
      assert(await p.locator('#domain-subnav-bar .domain-subnav-link').count() === 8, 'domain sub-nav should list 8 objectives');
    }],
    ['AI explain shows the thinking line, then a (stubbed) answer', async p => {
      await p.route('**/api/explain', async r => {
        await new Promise(res => setTimeout(res, 600));
        await r.fulfill({ json: { explanation: 'A stubbed explanation.' } });
      });
      await p.locator('.ai-explain-btn').first().click();
      const thinking = p.locator('.ai-thinking').first();
      await thinking.waitFor();
      assert(/Asking Claude/.test(await thinking.textContent()), 'thinking line shows no step');
      const out = p.locator('.ai-explain-output').first();
      await out.waitFor();
      assert(/stubbed explanation/.test(await out.textContent()), 'explanation not rendered');
    }],
  ],
  'netplus/domain2/obj-2-2': [
    ['STP security card flips', async p => {
      const card = p.locator('.flip-card').first();
      await card.click();
      assert(await card.evaluate(e => e.classList.contains('is-flipped')), 'flip card did not flip');
    }],
    ['deep dive opens and closes', async p => {
      const dive = p.locator('.deep-dive').first();
      const body = dive.locator('.deep-dive-body');
      assert(await body.isHidden(), 'deep dive starts open');
      await dive.locator('summary').click();
      await body.waitFor({ state: 'visible' });
      await dive.locator('summary').press('Enter');
      await body.waitFor({ state: 'hidden' });
    }],
  ],
  'netplus/domain3/obj-3-4': [['DNS matching game pairs', p => matchOnePair(p, '.matching-game')]],
  'netplus/domain4/obj-4-2': [['attack matching game pairs', p => matchOnePair(p, '.matching-game')]],
  'netplus/pbq/subnet-calculator': [
    ['jump links move within the page without resetting it', async p => {
      await p.fill('.sc-ip', '10.1.2.3');
      await p.click('.pbq-jump .inline-nav[data-anchor="sc-vlsm"]');
      await p.waitForFunction(() => location.hash === '#/netplus/pbq/subnet-calculator#sc-vlsm');
      await p.waitForTimeout(900);
      assert(await p.inputValue('.sc-ip') === '10.1.2.3', 'jump link re-rendered the page and lost the calculator input');
      const top = await p.evaluate(() => document.getElementById('sc-vlsm').getBoundingClientRect().top);
      const covered = await p.evaluate(() => document.getElementById('domain-subnav-bar')?.getBoundingClientRect().bottom || 52);
      assert(top >= covered, `anchored heading hidden under the sticky bars (${top} < ${covered})`);
    }],
    ['calculator recomputes as you type', async p => {
      await p.fill('.sc-ip', '10.0.0.200');
      await p.fill('.sc-prefix', '255.255.255.224');
      const text = await p.locator('.sc-out').textContent();
      assert(text.includes('10.0.0.192/27') && text.includes('10.0.0.223'), `wrong subnet: ${text}`);
      assert(text.includes('256 − 224 = 32'), 'magic number working not shown');
      assert(await p.locator('.sc-out .ip-v2-cell-split').count() === 3, 'split octet not marked in the binary view');
    }],
    ['VLSM planner allocates largest first', async p => {
      const text = await p.locator('.vlsm-out').textContent();
      assert(text.includes('192.168.50.0/26') && text.includes('192.168.50.112/30'), `unexpected plan: ${text}`);
      await p.click('.vlsm-add');
      await p.locator('.vlsm-row').last().locator('.vlsm-hosts').fill('500');
      assert(/Does not fit/.test(await p.locator('.vlsm-out').textContent()), 'oversized segment not flagged');
    }],
    ['drill grades a correct answer', async p => {
      const want = await p.evaluate(async () => {
        const m = await import('/js/ipv4.js');
        const [ip, prefix] = document.querySelector('.drill-q').textContent.split('/');
        const s = m.subnet(m.parseIp(ip), +prefix);
        return { network: m.fmtIp(s.network), broadcast: m.fmtIp(s.broadcast), first: m.fmtIp(s.first), last: m.fmtIp(s.last), hosts: String(s.usable) };
      });
      for (const [key, value] of Object.entries(want)) await p.fill(`.drill-field[data-key="${key}"]`, value);
      await p.click('.subnet-drill .pbq-check');
      assert(/^Correct/.test(await p.locator('.drill-status').textContent()), 'correct answer not accepted');
    }],
  ],
  'netplus/pbq/cli-troubleshooting': [
    ['console answers abbreviated IOS commands per host', async p => {
      const term = p.locator('.pbq-term').first();
      await term.locator('.pbq-term-tab', { hasText: 'SW2' }).click();
      await term.locator('.pbq-term-line input').fill('sh mac add');
      await term.locator('.pbq-term-line input').press('Enter');
      const out = await term.locator('.pbq-term-out:visible').textContent();
      assert(out.includes('00a0.c914.7e21') && out.includes('Fa0/14'), 'show mac address-table output missing');
      await term.locator('.pbq-term-line input').fill('show bogus');
      await term.locator('.pbq-term-line input').press('Enter');
      assert((await term.locator('.pbq-term-out:visible').textContent()).includes('% Invalid input'), 'unknown command not rejected');
      await term.locator('.pbq-term-line input').fill('sh i i b');
      await term.locator('.pbq-term-line input').press('Enter');
      assert((await term.locator('.pbq-term-out:visible').textContent()).includes('% Ambiguous command'), 'ambiguous abbreviation not rejected');
    }],
    ['PBQ grades, reveals and resets', async p => {
      const q = p.locator('.pbq').first();
      await q.locator('select').first().selectOption('00a0.c914.7e12');
      await q.locator('.pbq-check').click();
      assert(await q.locator('select').first().getAttribute('data-state') === 'wrong', 'wrong answer not marked');
      assert(await q.locator('.pbq-explain').isVisible(), 'explanation not shown after check');
      await q.locator('.pbq-reveal').click();
      await q.locator('.pbq-check').click();
      assert(/^All 4 correct/.test(await q.locator('.pbq-result').textContent()), 'revealed answers do not pass');
      await q.locator('.pbq-reset').click();
      assert(await q.locator('select').first().inputValue() === '' && await q.locator('.pbq-result').isHidden(), 'reset did not clear');
    }],
  ],
  'netplus/pbq/routing': [
    ['generated route lookups grade consistently', p => generatedScenariosGrade(p, 'routing-2')],
    ['console handles piped show commands', async p => {
      const term = p.locator('.pbq-term').first();
      await term.locator('.pbq-term-tab', { hasText: 'R1' }).click();
      await term.locator('.pbq-term-line input').fill('sh run | inc ip route');
      await term.locator('.pbq-term-line input').press('Enter');
      assert((await term.locator('.pbq-term-out:visible').textContent()).includes('ip route 172.20.4.0'), 'piped command not answered');
    }],
  ],
  'netplus/pbq/firewall-rules': [
    ['generated packet traces grade consistently', p => generatedScenariosGrade(p, 'firewall-rules-3')],
  ],
  'netplus/pbq/network-services': [
    ['generated DHCP scopes grade consistently', p => generatedScenariosGrade(p, 'network-services-1')],
    ['DHCP console follows the generated subnet', async p => {
      const q = p.locator('.pbq[data-pbq="network-services-1"]');
      await q.locator('.pbq-new').click();
      const gw = await q.locator('[data-gen="gw"]').getAttribute('data-answer');
      const term = q.locator('.pbq-term');
      assert(await term.locator('.pbq-term-tab').count() === 2, 'console tabs duplicated after a new scenario');
      await term.locator('.pbq-term-tab', { hasText: 'R1' }).click();
      await term.locator('.pbq-term-line input').fill('sh run int gi0/1.40');
      await term.locator('.pbq-term-line input').press('Enter');
      const out = await term.locator('.pbq-term-out:visible').textContent();
      assert(out.includes(`ip address ${gw} `) && !out.includes('ip helper-address'), `console does not show ${gw} without a helper`);
    }],
    ['DNS record chips grade', async p => {
      const q = p.locator('.pbq[data-pbq="network-services-2"]');
      await q.locator('.pbq-chip[data-value="a"]').click();
      await q.locator('.pbq-slot').first().click();
      await q.locator('.pbq-check').click();
      assert(await q.locator('.pbq-slot').first().getAttribute('data-state') === 'right', 'A record not accepted');
      assert(/^1 \/ 11/.test(await q.locator('.pbq-result').textContent()), 'DNS PBQ total is not 11');
    }],
  ],
  'netplus/pbq/exam': [
    ['sub-nav bar scrolls its active link into view', async p => {
      const inView = await p.evaluate(() => {
        const bar = document.getElementById('domain-subnav-bar'), b = bar.querySelector('.active').getBoundingClientRect(), r = bar.getBoundingClientRect();
        return b.left >= r.left && b.right <= r.right;
      });
      assert(inView, 'active sub-nav link is scrolled out of view');
    }],
    ['exam draws PBQs, hides checking, and grades on submit', async p => {
      await p.selectOption('.exam-count', '3');
      await p.click('.exam-begin');
      await p.locator('.exam-stage .pbq').nth(2).waitFor({ state: 'attached' });
      assert(await p.locator('.exam-stage .pbq:visible').count() === 1, 'more than one PBQ shown at once');
      assert(!(await p.locator('.exam-stage .pbq-check').first().isVisible()), 'Check button visible during the exam');
      const pages = await p.locator('.exam-stage .pbq').evaluateAll(els => els.map(e => e.dataset.pbq.replace(/-\d+$/, '')));
      assert(new Set(pages).size === 3, `PBQs not from three different labs: ${pages}`);
      await p.click('.exam-next');
      assert(await p.locator('.exam-nav button.current').textContent() === '2', 'Next did not move to question 2');
      await p.click('.exam-submit');
      const score = await p.locator('.exam-score').textContent();
      assert(/^\d+%$/.test(score), `no score shown: "${score}"`);
      assert(await p.locator('.exam-stage .pbq-explain:visible').count() === 3, 'explanations not shown for review');
      assert(!(await p.locator('.exam-bar').isVisible()), 'exam bar still shown after submit');
    }],
  ],
  'netplus/pbq/ip-addressing': [
    ['generated VLSM scenarios grade consistently and return placed chips', async p => {
      const q = p.locator('.pbq[data-pbq="ip-addressing-1"]');
      await q.locator('.pbq-chip').first().click();
      await q.locator('.pbq-slot').first().click();
      await generatedScenariosGrade(p, 'ip-addressing-1');
      await q.locator('.pbq-new').click();
      assert(await q.locator('.pbq-chip:visible').count() === 8, 'a chip stayed hidden after New scenario');
    }],
    ['generated misconfiguration scenarios grade consistently', p => generatedScenariosGrade(p, 'ip-addressing-2')],
    ['chips place by click and return when cleared', async p => {
      const q = p.locator('.pbq').first();
      const chip = q.locator('.pbq-chip[data-value="0-26"]');
      const slot = q.locator('.pbq-slot').first();
      await chip.click();
      await slot.click();
      assert(await slot.getAttribute('data-value') === '0-26' && await chip.isHidden(), 'chip not placed');
      await slot.click();
      assert(!(await slot.getAttribute('data-value')) && await chip.isVisible(), 'chip not returned');
    }],
    ['a real pass is recorded, a revealed one is not', async p => {
      const q = p.locator('.pbq[data-pbq="ip-addressing-1"]');
      await q.locator('.pbq-reveal').click();
      await q.locator('.pbq-check').click();
      assert(await q.locator('.pbq-status').count() === 0, 'revealed answers counted as a pass');
      const solo = p.locator('.pbq[data-pbq="ip-addressing-2"]');
      for (const s of await solo.locator('select.pbq-field').all()) await s.selectOption(await s.getAttribute('data-answer'));
      await solo.locator('.pbq-check').click();
      assert(/Passed/.test(await solo.locator('.pbq-status').textContent()), 'pass badge not shown');
      await p.evaluate(() => { location.hash = '#/netplus/pbq/overview'; });
      await routeIs(p, 'netplus/pbq/overview');
      const card = p.locator('.quicknav-card[data-path="netplus/pbq/ip-addressing"] .pbq-progress');
      assert(await card.textContent() === '1 / 2 passed', `overview shows "${await card.textContent()}"`);
      await p.waitForTimeout(900);
      assert(/^1 \/ \d+$/.test(await p.locator('.pbq-total-figure').textContent()), 'progress figure did not count the pass');
      const seg = p.locator('.pbq-rail-seg[aria-label^="IP Addressing"]');
      assert(await seg.evaluate(e => e.style.getPropertyValue('--fill')) === '50%', 'lab segment not half filled');
    }],
    ['host field accepts any usable address but not the gateway', async p => {
      const q = p.locator('.pbq').first();
      const host = q.locator('.pbq-field[data-check="host"]');
      await host.fill('192.168.50.90');
      await q.locator('.pbq-check').click();
      assert(await host.getAttribute('data-state') === 'right', 'valid host rejected');
      await host.fill('192.168.50.65');
      await q.locator('.pbq-check').click();
      assert(await host.getAttribute('data-state') === 'wrong', 'gateway accepted as a host');
    }],
  ],
  'netplus/pbq/wireless': [
    ['channels must be distinct non-overlapping', async p => {
      const q = p.locator('.pbq').first();
      const ch = q.locator('.pbq-field[data-group="ch24"]');
      for (const i of [0, 1, 2]) await ch.nth(i).selectOption('6');
      await q.locator('.pbq-check').click();
      assert(await ch.nth(0).getAttribute('data-state') === 'wrong', 'duplicate channel accepted');
      for (const [i, c] of [[0, '11'], [1, '1'], [2, '6']]) await ch.nth(i).selectOption(c);
      await q.locator('.pbq-check').click();
      assert(await ch.nth(2).getAttribute('data-state') === 'right', 'valid channel plan rejected');
    }],
  ],
  'netplus/pbq/ports-methodology': [
    ['chips place by drag and drop', async p => {
      const q = p.locator('.pbq').first();
      const slot = q.locator('.pbq-slot').first();
      await q.locator('.pbq-chip[data-value="22"]').dragTo(slot);
      assert(await slot.getAttribute('data-value') === '22', 'drag did not place the chip');
    }],
  ],
  'az104/stub': [
    ['old route resolves and shows its own sidebar', async p => {
      await routeIs(p, 'az104/az900-cram');
      assert(await p.locator('#sidebar-az104').isVisible(), 'AZ sidebar not shown');
      assert(!(await p.locator('#sidebar-netplus').isVisible()), 'Net+ sidebar still shown');
      assert(await p.locator('#sidebar-az104 .obj-link.active').count() === 1, 'AZ page not highlighted');
    }],
  ],
  'az104/az900-cram': [
    ['day tab switches panel', async p => {
      const group = p.locator('.cram-day-group').first();
      await group.locator('.cram-day-btn').nth(1).click();
      assert(await group.locator(':scope > .cram-day-panel').nth(1).evaluate(e => e.classList.contains('active')), 'day panel did not switch');
    }],
    ['checklist ticks and persists', async p => {
      await reveal(p, '.checklist[data-store]');
      const list = p.locator('.checklist[data-store]').first();
      const key = await list.getAttribute('data-store');
      await list.locator('.check-item').first().click();
      const stored = await p.evaluate(k => localStorage.getItem(k), key);
      assert(stored && JSON.parse(stored).c0 === true, 'checklist state not stored');
    }],
  ],
};

(async () => {
  const ri = process.argv.indexOf('--root');
  const root = path.resolve(ri >= 0 ? process.argv[ri + 1] : path.join(__dirname, '..'));
  const { chromium } = loadPlaywright();
  const server = await serve(root);
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  let failed = 0, passed = 0;
  try {
    for (const [route, scenarios] of Object.entries(SCENARIOS)) {
      for (const [name, run] of scenarios) {
        const errors = [];
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
        await ctx.route('**/api/explain', r => r.fulfill({ json: { explanation: 'A stubbed explanation.' } }));
        const page = await open(ctx, base, route, 'dark', undefined, undefined, m => errors.push(m));
        try {
          await run(page);
          assert(!errors.length, `page error: ${errors.join('; ')}`);
          passed++;
          console.log(`  ok    ${route}  ${name}`);
        } catch (e) {
          failed++;
          console.log(`  FAIL  ${route}  ${name}\n        ${e.message.split('\n')[0]}`);
        } finally {
          await ctx.close();
        }
      }
    }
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
