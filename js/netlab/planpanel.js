// The Plan tab of an addressing lab: one line per network, with its address, its size and the address of the router. Checking it
// says what does not fit, and a plan that fits goes to the routers. planlabs.js holds the rules.
import { judgePlan, usePlan, cidr } from './planlabs.js';
import { mask2ip } from '../net/ip.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/* env: { net, mission: keeps what the reader typed, changed(text) } */
export function planPanel(x, { net, mission, changed }) {
  const { plan } = mission, e = mission.typed ||= plan.rows.map(() => ({ net: '', prefix: 0, gw: '' })), sizes = [24, 25, 26, 27, 28, 29, 30], H = ['Network', 'Needs', 'Network address', 'Size', 'Router\'s address'];
  const input = (k, i, label) => `<input type="text" data-k="${k}${i}" value="${esc(e[i][k])}" aria-label="${esc(plan.rows[i].name)}: ${label}" inputmode="decimal" autocomplete="off" spellcheck="false">`;
  // Each cell has the div that labelTables() in app.js would add a moment later: moving a field takes the cursor out of it.
  x.innerHTML = `<form class="nl-plan" novalidate><table class="t"><thead><tr>${H.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${plan.rows.map((r, i) => `<tr><td data-k="${H[0]}"><div class="tdv"><b>${esc(r.name)}</b></div></td><td data-k="${H[1]}"><div class="tdv">${r.need}</div></td><td data-k="${H[2]}"><div class="tdv">${input('net', i, 'network address')}</div></td><td data-k="${H[3]}"><div class="tdv"><select data-k="prefix${i}" aria-label="${esc(r.name)}: size"><option value="0">/?</option>${sizes.map(p => `<option value="${p}"${p === e[i].prefix ? ' selected' : ''} title="${mask2ip(p)}">/${p}</option>`).join('')}</select></div></td><td data-k="${H[4]}"><div class="tdv">${r.link ? '<span>the first two</span>' : input('gw', i, 'address of the router')}</div></td></tr>`).join('')}</tbody></table>
<div class="nl-pb"><button class="btn pri">Check and use this plan</button><div class="nl-ps" role="status"></div></div></form>`;
  const f = x.querySelector('form'), out = f.querySelector('.nl-ps'), el = (k, i) => f.querySelector(`[data-k="${k}${i}"]`);
  const show = () => { const s = mission.said; f.querySelectorAll('.bad').forEach(b => b.classList.remove('bad')); out.className = `nl-ps ${s?.k || ''}`; out.innerHTML = s?.t || `All of them go into <b>${cidr(plan.block.net, plan.block.prefix)}</b>. What a network needs includes the address of its router.`; s?.bad?.forEach(b => el(b.k, b.row)?.classList.add('bad')); };
  f.oninput = q => { const [, k, i] = q.target.dataset.k.match(/^([a-z]+)(\d)$/); e[i][k] = k === 'prefix' ? +q.target.value : q.target.value.trim(); q.target.classList.remove('bad'); };
  f.onsubmit = q => {
    q.preventDefault(); const bad = judgePlan(plan, e);
    if (bad.length) { mission.said = { k: 'bad', bad, t: bad.slice(0, 2).map(b => `<p>${b.t}</p>`).join('') }; show(); return el(bad[0].k, bad[0].row)?.focus(); }
    usePlan(net, plan, e); mission.said = { k: 'ok', t: `<p><b>The plan fits.</b> The routers have their addresses now. Next, open each computer, then Settings, and give it an address of its network.</p>` }; changed('The routers have their addresses. The computers still need theirs.');
  };
  show();
}
