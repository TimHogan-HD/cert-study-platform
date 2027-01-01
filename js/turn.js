/* "Your turn": a figure that asks something of the reader has an amber title bar until it is done. Then it turns quiet and
   says "Done", so what is left stands out. What asks, and when it is done, is read from the figure's parts, so no figure
   needs code for it. Pages under "Hands-on practice" in the menu leave it out (js/app.js sets data-hands). The look is under "Your turn" in app.css. */
const ASKS = ['.kq-task', '.tc-o', '.pk2', '.match', '.sorter', '.ord', '.sd', '.rp', '.ls-brief', '.rt-set', '.kq-bar~.kq-msg', '.kq-msg~.kq-bar'];
const ASK = `.fig:is(.tc-r,${ASKS.map(x => `:has(>${x})`).join()}):has(>.bar):not(.kq:not(:has(>.kq-task)))`; // a console without a task is a tool

const all = (f, sel, test) => { const list = [...f.querySelectorAll(sel)]; return !!list.length && list.every(test); };
function done(f) {
  if (f.matches('.tc-r')) return all(f, 'li>.seg', x => x.querySelector('.on'));
  if (f.querySelector('.kq-nav button')) return all(f, '.kq-nav button', b => b.classList.contains('done')); // every step of it
  if (f.querySelector(':scope>.match')) return all(f, '.match button', b => b.classList.contains('done'));
  if (f.querySelector(':scope>.sorter')) return all(f, '.bucket .chip', b => b.classList.contains('ok')) && !f.querySelector('.pool .chip');
  if (f.querySelector(':scope>.ord')) return !f.querySelector('.ord-pool');
  if (f.querySelector(':scope>.sd')) return all(f, 'input', i => i.classList.contains('ok'));
  if (f.closest('[data-w=drill]')) return !!f.querySelector('.chip.ok'); // its quick questions never end, so one right answer will do
  if (f.querySelector(':scope>.rp')) return !!f.querySelector('.rp-f>b[style*="--ok"]');
  return !!f.querySelector('.tc-o .ok,.pk2>[data-a=again],.kq-msg.ok:not(.dstk *),.ls-st .ok');
}

const was = new WeakMap(); // the box of a figure, which stays when the figure is drawn again
function look(f) {
  const box = f.closest('[data-w]') || f, before = was.get(box);
  // A right answer stays right while the reader looks at why the others are wrong.
  const fin = done(f) || (before === true && f.matches('.tc-a'));
  was.set(box, fin);
  f.classList.add('turn');
  f.classList.toggle('fin', fin);
  if (fin && before === false) f.classList.add('now'); // it was done just now: the colour fades
}
function update(root) {
  if ('hands' in document.body.dataset) return; // a hands-on practice page is all exercise, so nothing needs marking
  const f = root.closest('.fig');
  if (f) { if (f.matches(ASK)) look(f); } else root.querySelectorAll(ASK).forEach(look);
}
/* Before the browser draws the change, so the bar never shows the wrong colour. */
export function initTurns() {
  const mo = new MutationObserver(list => {
    for (const e of new Set(list.map(r => r.target))) if (e.isConnected) update(e);
    mo.takeRecords();
  });
  mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  update(document.body);
}
