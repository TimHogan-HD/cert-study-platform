/* stage-rail.js — rails of weighted segments that drive a detail view.
   Ported from Construct "stage-progress": each segment is as wide as its share, the chosen
   one drives the detail above it, its colour's glow slides over it, and the figure counts
   up from zero so the number and the rail read as one fact changing. */

const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Count el's text from 0 to `to` with a cubic ease-out; `fmt` formats each frame. */
export function countUp(el, to, fmt = n => String(n), ms = 700) {
  if (!el) return;
  if (REDUCED() || to === 0) { el.textContent = fmt(to); return; }
  const began = performance.now();
  const id = (el._countId || 0) + 1;
  el._countId = id;
  el.textContent = fmt(0);
  const frame = now => {
    if (el._countId !== id) return;
    const t = Math.min(1, (now - began) / ms);
    el.textContent = fmt(Math.round(to * (1 - (1 - t) ** 3)));
    if (t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/* Overview: .domain-rail with .domain-rail-seg[data-domain][data-pct] and matching panels. */
export function initDomainRail() {
  document.querySelectorAll('.domain-rail').forEach(rail => {
    const segs = [...rail.querySelectorAll('.domain-rail-seg')];
    if (!segs.length) return;
    segs.forEach(s => { s.style.flexGrow = s.dataset.pct; s.style.flexBasis = '0'; });

    const glowTo = seg => {
      const r = rail.getBoundingClientRect();
      const b = seg.getBoundingClientRect();
      if (r.width) rail.style.setProperty('--x', `${((b.left + b.width / 2 - r.left) / r.width) * 100}%`);
    };

    function select(seg, focus) {
      const n = seg.dataset.domain;
      rail.dataset.active = n;
      segs.forEach(s => {
        const on = s === seg;
        s.setAttribute('aria-selected', String(on));
        s.tabIndex = on ? 0 : -1;
      });
      rail.querySelectorAll('.domain-rail-panel').forEach(p => {
        const on = p.dataset.domain === n;
        p.hidden = !on;
        if (on) {
          const name = p.querySelector('.domain-rail-name');
          name.style.animation = 'none';
          void name.offsetWidth; // restart the roll-in
          name.style.animation = '';
          const pct = p.querySelector('.domain-rail-pct');
          countUp(pct, Number(pct.dataset.pct), v => `${v}%`);
        }
      });
      glowTo(seg);
      if (focus) seg.focus();
    }

    segs.forEach((seg, i) => {
      seg.addEventListener('click', () => select(seg, false));
      seg.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        select(segs[(i + step + segs.length) % segs.length], true);
      });
    });

    const start = segs.find(s => s.getAttribute('aria-selected') === 'true') || segs[0];
    segs.forEach(s => { s.tabIndex = s === start ? 0 : -1; });
    requestAnimationFrame(() => glowTo(start));
    new ResizeObserver(() => glowTo(segs.find(s => s.getAttribute('aria-selected') === 'true') || start)).observe(rail);
  });
}

/* PBQ overview: one segment per lab card ([data-pbqs]), sized by its PBQ count and filled
   by its own passes. Hovering or focusing a segment names the lab; clicking opens it. */
export function paintPbqRail(done) {
  const host = document.querySelector('.pbq-total-card');
  if (!host) return;
  const labs = [...document.querySelectorAll('[data-pbqs]')];
  let rail = host.querySelector('.pbq-rail');
  const label = host.querySelector('.pbq-rail-label');
  if (!rail) {
    rail = document.createElement('div');
    rail.className = 'pbq-rail';
    rail.setAttribute('aria-label', 'Passes by lab');
    labs.forEach(lab => {
      const seg = document.createElement('button');
      seg.type = 'button';
      seg.className = 'pbq-rail-seg';
      seg.style.flexGrow = lab.dataset.pbqs.split(' ').length;
      seg.style.flexBasis = '0';
      seg.addEventListener('click', () => lab.click());
      const say = () => { if (label) label.textContent = seg.getAttribute('aria-label'); };
      seg.addEventListener('mouseenter', say);
      seg.addEventListener('focus', say);
      rail.append(seg);
    });
    rail.addEventListener('mouseleave', () => { if (label) label.textContent = ''; });
    host.querySelector('.pbq-total-head').after(rail);
  }
  const segs = rail.querySelectorAll('.pbq-rail-seg');
  let passed = 0, total = 0;
  labs.forEach((lab, i) => {
    const ids = lab.dataset.pbqs.split(' ');
    const n = ids.filter(id => done[id]).length;
    passed += n; total += ids.length;
    const name = lab.querySelector('.quicknav-title')?.textContent || 'Lab';
    segs[i].style.setProperty('--fill', `${(n / ids.length) * 100}%`);
    segs[i].setAttribute('aria-label', `${name}: ${n} of ${ids.length} passed`);
  });
  countUp(host.querySelector('.pbq-total-figure'), passed, v => `${v} / ${total}`);
  return { passed, total };
}
