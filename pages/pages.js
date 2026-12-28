// Theme button of the Security+ facts page.
const root = document.documentElement;

const theme = document.getElementById('theme-toggle');
const paintTheme = () => { theme.textContent = root.dataset.theme === 'light' ? 'Switch to dark' : 'Switch to light'; };
theme.onclick = () => {
  root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
  try { localStorage.setItem('csp-theme', root.dataset.theme); } catch (e) { }
  paintTheme();
};
paintTheme();
