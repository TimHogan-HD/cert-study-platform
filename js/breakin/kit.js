// What the three practice websites of the break-in labs share: the browser window, and the colours of code.
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// The small signs of a browser window.
const svg = d => `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { page: svg('M3 3.5h4a1.5 1.5 0 0 1 1 .5 1.5 1.5 0 0 1 1-.5h4v9H9a1.5 1.5 0 0 0-1 .5 1.5 1.5 0 0 0-1-.5H3zM8 4v9'), close: svg('M4.5 4.5l7 7M11.5 4.5l-7 7'), plus: svg('M8 3.5v9M3.5 8h9'), min: svg('M4 8h8'), max: svg('M4.5 4.5h7v7h-7z'), back: svg('M13 8H3.5M7.5 4L3.5 8l4 4'), next: svg('M3 8h9.5M8.5 4l4 4-4 4'), reload: svg('M12.5 8a4.5 4.5 0 1 1-1.4-3.2L12.5 6M12.5 3v3h-3'), lock: svg('M4.5 7.5h7v5h-7zM6 7.5V5.5a2 2 0 0 1 4 0v2') };

// A browser window. tabs: [[key, title]], address: HTML of the address field, body: HTML of the page.
export const browser = (tabs, address, body) => `<div class="bi-web"><div class="bi-tabs" aria-hidden="true">${tabs.map(([k, t], i) => `<span data-tab="${k}"${i ? '' : ' class="on"'}>${ICON.page}<em>${esc(t)}</em>${ICON.close}</span>`).join('')}${ICON.plus}<i></i>${ICON.min}${ICON.max}${ICON.close}</div><div class="bi-url"><span aria-hidden="true">${ICON.back}${ICON.next}${ICON.reload}</span><b>${ICON.lock}${address}</b></div>${body}</div>`;
// Shows one of several pages that share a place.
export const turnTo = (box, k) => box.querySelectorAll('[data-pg]').forEach(x => { const on = x.dataset.pg === k; x.classList.toggle('on', on); x.inert = !on; });

// Text of which a part, from a to b, was written by the reader.
export const mine = (text, a, b) => (a < 0 || b <= a ? esc(text) : `${esc(text.slice(0, a))}<u class="me">${esc(text.slice(a, b))}</u>${esc(text.slice(b))}`);
export const OUTLINED = '<span><u class="me">outlined</u> = typed by you</span>';

export const colourJs = s => esc(s).replace(/(\/\/[^\n]*)|(&quot;.*?&quot;)|\b(const|let|if|return|try|catch)\b/g, (m, c, q, w) => `<i class="${c ? 'n' : q ? 's' : 'o'}">${m}</i>`);
export const colourHtml = s => esc(s).replace(/(&lt;!--[\s\S]*?--&gt;)|(&quot;.*?&quot;)|(&lt;\/?[a-z][a-z0-9]*|\/?&gt;)/gi, (m, c, q, t) => `<i class="${c ? 'n' : q ? 's' : 'o'}">${m}</i>`);
// An editor: a see-through text field on top of the same text in colour.
export const editor = label => `<div class="kq-ed"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocomplete="off" autocapitalize="none" autocorrect="off" aria-label="${esc(label)}"></textarea></div>`;
export function wireEditor(box, colour, oninput) {
  const t = box.querySelector('textarea'), pre = box.querySelector('pre'), draw = () => { pre.innerHTML = `${colour(t.value)}\n`; };
  t.oninput = () => { draw(); oninput(); };
  t.onscroll = () => { pre.scrollTop = t.scrollTop; };
  return { get: () => t.value, set(s) { if (t.value !== s) t.value = s; t.scrollTop = pre.scrollTop = 0; draw(); } };
}
