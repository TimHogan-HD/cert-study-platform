/* Two small buttons at the lower right of a long page: to its top, and to its end. They show on any page that is much higher
   than the window. On phones, where they lie over the text, they go away when the reader stops scrolling. */
import { glideToY } from './motion.js';
const LONG = 2.5, NEAR = 120, REST = 2200; // windows high, px from an end that count as there, ms

export function jumpButtons() {
  const box = document.createElement('div'), view = document.querySelector('.view'), page = document.documentElement;
  const arrow = d => `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  box.className = 'jump'; box.hidden = true; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Jump');
  box.innerHTML = `<button type="button" title="To the top" aria-label="To the top">${arrow('M5 4h14M12 20V8M6.5 13.5L12 8l5.5 5.5')}</button><button type="button" title="To the end" aria-label="To the end">${arrow('M5 20h14M12 4v12M6.5 10.5L12 16l5.5-5.5')}</button>`;
  const [up, down] = box.children, end = () => page.scrollHeight - innerHeight;
  up.onclick = () => glideToY(0); down.onclick = () => glideToY(end());
  let rest = 0, queued = 0;
  const look = () => { queued = 0; box.hidden = page.scrollHeight < LONG * innerHeight; up.disabled = scrollY < NEAR; down.disabled = scrollY > end() - NEAR; };
  const soon = () => { if (!queued) queued = requestAnimationFrame(look); };
  addEventListener('scroll', () => { box.classList.add('live'); clearTimeout(rest); rest = setTimeout(() => box.classList.remove('live'), REST); soon(); }, { passive: true });
  addEventListener('resize', soon); new ResizeObserver(soon).observe(view);
  document.body.append(box);
}
