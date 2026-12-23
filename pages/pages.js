// Behaviour for the standalone pages: theme button, day tabs, accordions, toggle groups,
// checklists, and "Explain differently".
import { TUTOR_API, askSite } from '../js/site.js';

const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement;

const theme = document.getElementById('theme-toggle');
const paintTheme = () => { theme.textContent = root.dataset.theme === 'light' ? 'Switch to dark' : 'Switch to light'; };
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('csp-theme', root.dataset.theme); } catch (e) { }
  paintTheme();
};
paintTheme();

for (const group of $$('.cram-day-group')) {
  const btns = $$(':scope > .cram-day-tabs .cram-day-btn', group), panels = $$(':scope > .cram-day-panel', group);
  btns.forEach((b, i) => {
    b.onclick = () => {
      btns.forEach(x => x.classList.toggle('active', x === b));
      panels.forEach((p, k) => p.classList.toggle('active', k === i));
    };
  });
}

for (const h of $$('.accordion-header')) {
  h.onclick = () => { const on = h.classList.toggle('open'); h.nextElementSibling.classList.toggle('open', on); };
}

for (const group of $$('.toggle-group')) {
  const btns = $$('.toggle-btn', group);
  btns.forEach(b => {
    b.onclick = () => btns.forEach(x => {
      x.classList.toggle('active', x === b);
      document.getElementById(x.dataset.target)?.classList.toggle('active', x === b);
    });
  });
}

// Ticks persist under the data-store value itself; readers already have progress saved there.
for (const list of $$('.checklist[data-store]')) {
  const key = list.dataset.store;
  let state = {};
  try { state = JSON.parse(localStorage.getItem(key)) || {}; } catch (e) { }
  $$('.check-item', list).forEach((item, i) => {
    item.classList.toggle('checked', !!state['c' + i]);
    item.onclick = () => {
      state['c' + i] = item.classList.toggle('checked');
      try { localStorage.setItem(key, JSON.stringify(state)); } catch (e) { }
    };
  });
}

for (const btn of $$('.ai-explain-btn')) {
  if (!TUTOR_API) { btn.remove(); continue; }
  const out = document.createElement('div');
  out.className = 'ai-explain-output callout callout-blue';
  out.setAttribute('role', 'status');
  out.style.display = 'none';
  btn.after(out);
  btn.onclick = async () => {
    btn.disabled = true;
    out.style.display = 'block';
    out.textContent = 'Thinking…';
    try { out.textContent = (await askSite(btn.dataset.topic)).replace(/\*\*|`/g, ''); } catch (e) { out.textContent = e.message; }
    btn.disabled = false;
  };
}
