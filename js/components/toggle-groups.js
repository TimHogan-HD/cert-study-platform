/* toggle-groups.js — segmented control: button groups that switch which .toggle-panel is shown.
   Ported from Construct "segmented-control": one pill travels between picks, its leading
   edge moving first so it stretches toward the target and gathers itself. Arrow keys move
   the pick. */

const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEAD = '0.22s cubic-bezier(.3,1.4,.5,1)';
const TRAIL = '0.38s cubic-bezier(.3,1.2,.5,1)';

export function initToggleGroups() {
  document.querySelectorAll('.toggle-group').forEach(group => {
    const btns = [...group.querySelectorAll('.toggle-btn')];
    if (!btns.length) return;
    const pill = document.createElement('span');
    pill.className = 'toggle-pill';
    pill.setAttribute('aria-hidden', 'true');
    group.prepend(pill);
    group.setAttribute('role', 'tablist');

    let lastLeft = null;
    function place(btn, animate) {
      const left = btn.offsetLeft;
      const right = group.clientWidth - (btn.offsetLeft + btn.offsetWidth);
      if (!animate || REDUCED() || lastLeft === null) {
        pill.style.transition = 'none';
      } else {
        const toRight = left > lastLeft;
        pill.style.transition = [
          `left ${toRight ? TRAIL : LEAD}`, `right ${toRight ? LEAD : TRAIL}`,
          `top ${TRAIL}`, `height ${TRAIL}`,
        ].join(', ');
      }
      pill.style.left = `${left}px`;
      pill.style.right = `${right}px`;
      pill.style.top = `${btn.offsetTop}px`;
      pill.style.height = `${btn.offsetHeight}px`;
      lastLeft = left;
    }

    function select(btn, focus) {
      btns.forEach(b => {
        const on = b === btn;
        b.classList.toggle('active', on);
        b.setAttribute('aria-selected', String(on));
        b.tabIndex = on ? 0 : -1;
      });
      place(btn, true);
      const container = btn.closest('.toggle-container') || btn.closest('section') || document;
      container.querySelectorAll('.toggle-panel').forEach(p => p.classList.remove('active'));
      document.getElementById(btn.dataset.target)?.classList.add('active');
      if (focus) btn.focus();
    }

    btns.forEach((btn, i) => {
      btn.setAttribute('role', 'tab');
      btn.addEventListener('click', () => select(btn, false));
      btn.addEventListener('keydown', e => {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === 'Home' || e.key === 'End' || step) {
          e.preventDefault();
          const next = e.key === 'Home' ? 0 : e.key === 'End' ? btns.length - 1 : (i + step + btns.length) % btns.length;
          select(btns[next], true);
        }
      });
    });

    const start = btns.find(b => b.classList.contains('active')) || btns[0];
    btns.forEach(b => {
      b.setAttribute('aria-selected', String(b === start));
      b.tabIndex = b === start ? 0 : -1;
    });
    place(start, false);
    group.classList.add('is-ready');
    new ResizeObserver(() => place(btns.find(b => b.classList.contains('active')) || start, false)).observe(group);
  });
}
