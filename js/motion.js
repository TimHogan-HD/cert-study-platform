/* Motion with a job: it shows what changed and where it went, so nothing jumps.
   - swap() crossfades a page change, the theme, and the lesson menu. site.js, app.js and az900.js call it.
   - One click listener covers every figure and quiz, so no figure needs code for it: a figure that changes height
     glides to it, a changed message fades in, and the pill of a segmented control slides to the pressed button.
   The rest is CSS, in the "Motion" part of app.css. A reader who asks for reduced motion gets none of it. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const EASE = 'cubic-bezier(.2,.7,.2,1)', root = document.documentElement;

/* Runs change() behind a crossfade. kind goes on the root as data-swap, for CSS that wants to know. */
export function swap(change, kind) {
  if (calm.matches || !document.startViewTransition || document.hidden) return Promise.resolve(change());
  root.dataset.swap = kind;
  const t = document.startViewTransition(change);
  t.ready.catch(() => { }); // a second change skips the first one's animation
  t.finished.catch(() => { }).then(() => { if (last === t) delete root.dataset.swap; });
  last = t;
  return t.updateCallbackDone;
}
let last = null;

export const glideToY = top => scrollTo({ top, behavior: calm.matches ? 'auto' : 'smooth' });
export const glideTo = (e, block = 'start') => e.scrollIntoView({ block, behavior: calm.matches ? 'auto' : 'smooth' });

/* Where the reader was on a page, kept with its history entry, so Back returns to the same spot. */
export const place = {
  keep() { clearTimeout(timer); timer = 0; if ((history.state?.y || 0) !== Math.round(scrollY)) history.replaceState({ ...history.state, y: Math.round(scrollY) }, ''); },
  get: () => history.state?.y || 0,
  top() { history.replaceState({ ...history.state, y: 0 }, ''); }, // the page starts at its top the next time it is drawn
};
let timer = 0;
history.scrollRestoration = 'manual';
addEventListener('scroll', () => { if (!timer) timer = setTimeout(place.keep, 200); }, { passive: true });

// ---------- figures and quizzes ----------
const BOX = '[data-w],#w,#rvw', FIG = ':scope>:is(.fig,.q)', PILL = '.seg,.tabs';
// Text that answers a press. Of texts stacked in one place, only the one on show counts.
const SAID = ':is(.dstk,.ex-stack,.cmpstack)>.on,.kq-msg:not(.dstk *),.fbk>*,.cap:not(:has(.dstk)),.fdet,.pk-f,.fbx,.rb-out,.sc-how,.st-fb,.rp-f';
const outer = e => { let b = e.closest(BOX); while (b?.parentElement.closest(BOX)) b = b.parentElement.closest(BOX); return b; };
const said = box => [...box.querySelectorAll(SAID)];
const stop = (e, id) => e.getAnimations().forEach(a => { if (a.id === id) a.cancel(); });

document.addEventListener('click', e => {
  if (e.target.closest?.('a[href^="#"]')) place.keep();
  const b = e.target.closest?.('button,summary,[role=button],input,label,tr,li'), box = b && outer(b);
  const bar = b?.closest(PILL), at = bar && [...(box || document).querySelectorAll(PILL)].indexOf(bar), was = bar && pill(bar);
  if (!box && !bar) return;
  const fig = box?.querySelector(FIG);
  if (fig && box.wide !== box.offsetWidth) { box.wide = box.offsetWidth; [fig, ...fig.children].forEach(loose); }
  const seen = fig?.offsetHeight; if (fig) stop(fig, 'glide'); // a press during a glide starts from the height on show
  const sizes = fig && parts(fig), y = box?.getBoundingClientRect().top, texts = box && new Set(said(box).map(x => x.textContent));
  requestAnimationFrame(() => {
    if (was) slide((box || document).querySelectorAll(PILL)[at], was);
    if (!box?.isConnected) return;
    const now = box.querySelector(FIG);
    if (now && sizes) { hold(sizes, [now, ...now.children]); if (!calm.matches) glide(now, seen); }
    if (!calm.matches && y !== undefined) for (const x of said(box)) if (!texts.has(x.textContent)) { stop(x, 'said'); x.animate([{ opacity: .15, transform: 'translateY(4px)' }, {}], { duration: 220, easing: EASE, id: 'said' }); }
  });
}, true);

function glide(fig, from) {
  const to = fig.offsetHeight;
  if (Math.abs(to - from) > 1) fig.animate([{ height: `${from}px`, overflow: 'clip' }, { height: `${to}px`, overflow: 'clip' }], { duration: Math.abs(to - from) > 240 ? 300 : 220, easing: EASE, id: 'glide' });
}
/* What has grown for a long text keeps its height, so the next short one doesn't pull the page back up. That goes for the
   message box, and for a part of the figure, or the whole of it, that would lose only a few lines. A new width starts over. */
const FEW = 72, parts = fig => [fig, ...fig.children].map(x => [x, x.offsetHeight]);
const loose = x => { if (x.dataset.held) { x.style.minHeight = x.style.alignContent = ''; delete x.dataset.held; } };
function hold(was, now) {
  if (was.length !== now.length) return;
  now.forEach(loose);
  for (let i = now.length - 1; i >= 0; i--) { // the figure itself last, when its parts have their heights
    const x = now[i], h = x.offsetHeight, lost = was[i][1] - h;
    if (lost > 0 && (lost <= FEW || x.matches('.kq-msg'))) { x.dataset.held = 1; x.style.minHeight = `${h + lost}px`; if (i) x.style.alignContent = 'start'; }
  }
}

const pill = bar => { const on = bar.querySelector('button.on'); return on && { on, x: on.offsetLeft, y: on.offsetTop, w: on.offsetWidth, h: on.offsetHeight }; };
/* The picked look moves from the old button to the new one. A copy of it slides under the text; the button gets its own look back at the end. */
function slide(bar, was) {
  const now = bar && pill(bar);
  if (!now || calm.matches || now.x === was.x && now.y === was.y) return;
  bar.querySelector('.pillx')?.remove();
  const line = bar.matches('.tabs'), s = getComputedStyle(now.on), p = document.createElement('i');
  p.className = 'pillx'; p.setAttribute('aria-hidden', 'true');
  bar.classList.add('sliding'); // turns the buttons' own transitions off, so these are the final colours
  Object.assign(p.style, line ? { height: '2px', background: s.borderBottomColor } : { height: `${now.h}px`, background: s.backgroundColor, boxShadow: s.boxShadow, borderRadius: s.borderRadius });
  p.style.width = `${now.w}px`; p.style.left = `${now.x}px`; p.style.top = `${line ? now.y + now.h - 2 : now.y}px`;
  bar.classList.add('slid'); bar.append(p);
  p.animate([{ transform: `translate(${was.x - now.x}px,${was.y - now.y}px)`, width: `${was.w}px` }, { transform: 'none' }], { duration: 220, easing: EASE })
    .finished.catch(() => { }).then(() => { p.remove(); if (!bar.querySelector('.pillx')) bar.classList.remove('sliding', 'slid'); });
}
