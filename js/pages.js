/* Splits what is higher than its box into pages, so a lab never makes the reader scroll. The split follows the size of the box,
   which follows the window, and is made again when either changes. The box needs a height of its own (one.css).

   const pg = pages(box, nav, onTurn);   nav: an empty element for "Part 1 of 2" and its arrows, or null; onTurn is called after every turn
   pg.draw(keep)  after the content has changed. It opens the first page, or with keep the one that was open
   pg.to(el)      opens the page that holds el
   pg.next()      turns to the next page, and says whether there was one
   pg.at, pg.n    the open page and how many there are

   Headings and anything with data-stay are on every page, and so is the head of a table. Nothing that fits on a page of its own
   is cut, unless it is higher than BIG of the box: then its rows, items or lines are split. */
const BIG = .34, STAY = 'h1,h2,thead,colgroup,[data-stay]', WITH = 'h3,h4,caption,.sp-lt,.po-f>label'; // WITH: never the last on a page
const shown = e => getComputedStyle(e).display !== 'none' && !e.hidden;

function collect(root, high, items, holders) {
  for (const e of root.children) {
    if (e.matches(STAY) || !shown(e)) continue;
    // Plain text of many lines: each line becomes a part of its own.
    if (e.matches('pre') && !e.children.length && e.offsetHeight > high * .9) e.innerHTML = e.innerHTML.split('\n').map(t => `<span class="pg-l">${t || ' '}</span>`).join('');
    const kids = [...e.children].filter(shown), text = [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim());
    const block = kids.length && kids.every(k => !/^inline/.test(getComputedStyle(k).display));
    if (e.offsetHeight > high * BIG && block && !text && !e.matches('[data-whole],svg,tr,li:not(:has(>*>*)),select,textarea,button')) { holders.push(e); e._high = e.offsetHeight; collect(e, high, items, holders); }
    else items.push(e);
  }
}

export function pages(box, nav, onTurn) {
  let items = [], holders = [], cuts = [0], at = 0, was = '';
  const hide = (e, off) => e.classList.toggle('pg-off', off);
  const only = (from, to) => { items.forEach((e, i) => hide(e, i < from || i >= to)); for (let i = holders.length - 1; i >= 0; i--) hide(holders[i], !items.some((e, k) => k >= from && k < to && holders[i].contains(e))); };
  const fits = () => box.scrollHeight <= box.clientHeight + 1;
  const api = {
    get at() { return at; }, get n() { return cuts.length; },
    draw(keep) {
      const first = keep && items[cuts[at]], top = box.scrollTop;
      box.querySelectorAll('.pg-off').forEach(e => hide(e, false)); hide(box, false);
      items = []; holders = []; cuts = [0]; at = 0; was = `${box.clientWidth}x${box.clientHeight}`;
      if (box.clientHeight && !fits()) {
        collect(box, box.clientHeight, items, holders);
        for (let from = 0; ;) {
          // The last item that still fits, found by halving.
          let lo = from + 1, hi = items.length; only(from, hi);
          if (!fits()) { while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); only(from, mid); if (fits()) lo = mid; else hi = mid - 1; } } else lo = hi;
          while (lo < items.length && lo > from + 1 && items[lo - 1].matches(WITH)) lo--;
          if (lo >= items.length) break;
          // Something that would fit on a page of its own starts there, unless this page would be left almost empty.
          const part = holders.find(h => h.contains(items[lo - 1]) && h.contains(items[lo]) && h._high < box.clientHeight), start = part ? items.findIndex(e => part.contains(e)) : 0;
          if (start > from) {
            let to = start; while (to > from + 1 && items[to - 1].matches(WITH)) to--;
            only(from, to); const last = items[to - 1].getBoundingClientRect().bottom - box.getBoundingClientRect().top;
            if (last > box.clientHeight * .35) lo = to;
          }
          cuts.push(from = lo);
        }
      }
      if (first) { const i = items.indexOf(first); if (i >= 0) at = cuts.findLastIndex(c => c <= i); }
      turn(); box.scrollTop = keep ? top : 0;
    },
    to(el) { const i = items.findIndex(e => e === el || e.contains(el) || el.contains(e)); if (i >= 0) { at = cuts.findLastIndex(c => c <= i); turn(); } },
    next() { if (at >= cuts.length - 1) return false; at++; turn(); return true; },
    back() { if (!at) return false; at--; turn(); return true; },
  };
  function turn() {
    if (cuts.length > 1) only(cuts[at], cuts[at + 1] ?? items.length);
    if (nav) {
      nav.classList.toggle('on', cuts.length > 1);
      nav.querySelector('span').innerHTML = `<i>Part </i>${at + 1} of ${cuts.length}`;
      nav.firstElementChild.disabled = !at; nav.lastElementChild.disabled = at === cuts.length - 1;
    }
    onTurn?.(api);
  }
  if (nav) {
    nav.classList.add('pgn');
    nav.innerHTML = '<button type="button" data-pg="-1" aria-label="Previous part">‹</button><span></span><button type="button" data-pg="1" aria-label="Next part">›</button>';
    nav.onclick = e => { const b = e.target.closest('[data-pg]'); if (b) { +b.dataset.pg > 0 ? api.next() : api.back(); box.scrollTop = 0; } };
  }
  new ResizeObserver(() => { if (`${box.clientWidth}x${box.clientHeight}` !== was) api.draw(true); }).observe(box);
  return api;
}

// The list page of many labs or questions shows one group at a time: a tab per group, and the same as a menu on a phone.
//   groups: [{ t: name, p: one line about the group, items: the cards as html, n: how many }], extra: html between the text and the tabs, at: the group to open; returns the html, and groupTabs() makes it work
export const groupList = (title, lead, groups, note = '', extra = '') => `<div class="wrap one gl" data-phone="scroll"><div class="one-h"><h1>${title}</h1></div><p>${lead}</p>${extra}
<div class="gl-t"><div class="gl-k"${groups.length < 2 ? ' hidden' : ''} role="group" aria-label="Groups">${groups.map((g, i) => `<button data-g="${i}">${g.t}<i>${g.n}</i></button>`).join('')}</div><select aria-label="Group"${groups.length < 2 ? ' hidden' : ''}>${groups.map((g, i) => `<option value="${i}">${g.t} (${g.n})</option>`).join('')}</select><div class="gl-n"></div></div>
<div class="one-b gl-b">${groups.map(g => `<section class="gl-g" aria-label="${g.t}">${g.p ? `<p data-stay>${g.p}</p>` : ''}<div class="pbq-cards">${g.items}</div></section>`).join('')}</div>${note ? `<p class="ex-note">${note}</p>` : ''}</div>`;
export function groupTabs(el, at, onPick) {
  const pg = pages(el.querySelector('.gl-b'), el.querySelector('.gl-n'));
  const go = n => { onPick(n); el.querySelectorAll('.gl-g').forEach((g, i) => g.classList.toggle('on', i === n)); el.querySelectorAll('[data-g]').forEach((b, i) => { b.classList.toggle('on', i === n); b.setAttribute('aria-pressed', i === n); }); el.querySelector('.gl select').value = n; pg.draw(); };
  el.querySelectorAll('[data-g]').forEach((b, i) => { b.onclick = () => go(i); }); el.querySelector('.gl select').onchange = e => go(+e.target.value);
  go(at);
}

// A page of one screen with several parts: tabs in its heading line, and the same as a menu on a phone (one.css).
export const tabHead = (h, names) => `<div class="one-h"><h1>${h}</h1><div class="seg one-tabs" role="group" aria-label="Parts of this page">${names.map((t, i) => `<button data-tab="${i}" class="${i ? '' : 'on'}" aria-pressed="${!i}">${t}</button>`).join('')}</div><select class="one-sel" aria-label="Parts of this page">${names.map((t, i) => `<option value="${i}">${t}</option>`).join('')}</select></div>`;
// On a phone, a tool that needs two screens shows one half at a time.
export const halves = (...names) => `<div class="seg one-half" role="group" aria-label="What to show">${names.map((t, i) => `<button data-half="${i}" class="${i ? '' : 'on'}" aria-pressed="${!i}">${t}</button>`).join('')}</div>`;
export function halfTabs(el) {
  el.querySelectorAll('[data-half]').forEach(b => { b.onclick = () => { const box = b.closest('[data-t]'); box.dataset.t = b.dataset.half; box.querySelectorAll('[data-half]').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); }; });
}
export function pageTabs(el, at = 0, onPick) {
  const press = (q, k, n) => el.querySelectorAll(q).forEach(b => { const on = b.dataset[k] === `${n}`; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
  const go = n => { [...el.querySelector('.one-t').children].forEach((x, i) => x.classList.toggle('on', i === +n)); press('.one-h [data-tab]', 'tab', n); onPick?.(+n); el.querySelector('.one-sel').value = n; };
  el.querySelectorAll('.one-h [data-tab]').forEach(b => { b.onclick = () => go(b.dataset.tab); }); el.querySelector('.one-sel').onchange = e => go(e.target.value);
  halfTabs(el);
  go(at);
  return go;
}
