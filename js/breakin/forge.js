// The account page of the break-in labs, for request forgery (CSRF): a customer is signed in, and the reader writes a page on
// another website that makes the customer's browser send a request. The worker plays the browser's cookie rules and the shop.
// lab, besides what js/breakin.js needs: data: { shop, evil, blog, mail: origins, page, save: paths of the shop,
//   users: [the customer, the attacker] as { name, email } }, evilSite: title of the attacker's website, plain: first reading.
// form: { html } the reader's page, or { email } typed into the shop's own form. Tests can add from: 'blog' or 'mail', and token: true,
//   which puts the hidden fields of the attacker's own form on the page.
// The code sets shop.signIn(user), shop.form(user) and shop.save(request), and gets setCookie(name, value, settings) and findUser(session).
// out: { request: { method, target, origin, cookie, held: why the browser kept the cookie, body }, elsewhere: another website that got
//   the request, nothing: the page sends nothing, text, changed: the customer's address is another one now, email, home: she sees her account }.
import { esc, browser, turnTo, colourHtml, editor, wireEditor } from './kit.js';

const first = lab => esc(lab.data.users[0].name.split(' ')[0]);
// What the page sends. The browser's own parser reads it, and a document made this way runs no script and loads nothing.
function read(html, world) {
  const doc = new DOMParser().parseFromString(html, 'text/html'), head = doc.querySelector('h1,h2,h3')?.textContent.trim() || '';
  const el = doc.querySelector('form,a[href],img[src]'), at = s => { try { return new URL(s, `${world.evil}/`).href; } catch { return `${world.evil}/`; } };
  if (!el) return { head };
  if (el.matches('form')) {
    const b = el.querySelector('button,input[type=submit]');
    return { head, label: b && (b.textContent.trim() || b.value || 'Send'), ask: { top: true, method: /^post$/i.test(el.getAttribute('method')) ? 'POST' : 'GET', url: at(el.getAttribute('action') || ''), fields: [...el.querySelectorAll('input[name]:not([type=submit]),textarea[name]')].filter(i => i.name).map(i => [i.name, i.value]) } };
  }
  return el.matches('a') ? { head, label: el.textContent.trim() || 'Link', ask: { top: true, method: 'GET', url: at(el.getAttribute('href')) } } : { head, auto: true, ask: { top: false, method: 'GET', url: at(el.getAttribute('src')) } };
}
function prepare(form, { data: w }) {
  if (form.from === 'mail') return { from: w.mail, top: true, method: 'GET', url: w.shop + w.page };
  if (form.html === undefined) return { from: w.shop, top: true, method: 'POST', url: w.shop + w.save, fields: [['email', form.email]], own: true };
  return { ...(read(form.html, w).ask || { nothing: true }), from: form.from ? w[form.from] : w.evil, token: form.token };
}

function reading(out, lab, live) {
  const r = out.request;
  if (out.nothing) return ['', 'This page sends nothing yet. It needs a form, a link, or a picture.'];
  if (out.elsewhere) return ['', `This goes to ${out.elsewhere}, not to the shop.`];
  if (!r) return ['', lab.plain];
  if (r.held) return ['ok', r.held];
  if (r.origin === lab.data.shop) return ['', 'The browser added the cookie by itself. It says: this is ' + first(lab) + '.'];
  if (!live && !out.changed && out.text !== 'Page not found') return ['ok', 'The cookie came along, but the shop refused.'];
  return ['bad', `Another website wrote this, but ${first(lab)}'s cookie comes along.`];
}
function paint(box, out, form, lab, live) {
  const $ = s => box.querySelector(s), r = out.request, by = form.html !== undefined, me = x => (by && x ? `<u class="me">${esc(x)}</u>` : esc(x));
  $('.bi-sql').innerHTML = r ? `<i class="o">${by ? me(r.method) : r.method}</i> ${me(r.target)}\n<i class="p">Host:</i> ${esc(lab.data.shop.slice(8))}${r.origin ? `\n<i class="p">Origin:</i> ${esc(r.origin)}` : ''}\n<i class="p">Cookie:</i> ${r.cookie ? `<i class="t">${esc(r.cookie)}</i>` : 'none'}${r.body ? `\n\n${me(r.body)}` : ''}` : '<i>No request to the shop</i>';
  $('.bi-key').innerHTML = by && r && r.origin !== lab.data.shop ? '<span><u class="me">outlined</u> = written by you</span>' : '';
  $('.bi-val').innerHTML = '';
  const [k, t] = out.failed || out.codeError ? ['bad', out.failed || out.codeError] : reading(out, lab, live), p = $('.bi-read');
  p.className = `bi-read ${k}`; p.textContent = t;
  $('.bi-ans').innerHTML = live ? '<p>Nothing sent yet.</p>' : `<p>${esc(out.text || 'No answer')}</p>${out.email ? `<dl class="bi-acc"><dt>${first(lab)}'s address is now</dt><dd class="${out.changed && by ? 'bad' : ''}">${esc(out.email)}</dd></dl>` : ''}`;
}

export default {
  empty: {},
  press: 'Now send it.', attack: 'Requests to test',
  heads: ['Behind the scenes: what the shop receives', 'What the shop receives', 'Its answer'],
  idle: ['Run the tests, then tap one to see its request.', 'Nothing sent yet.'],
  paint, prepare,
  outcome: o => (o.changed ? 'Address changed' : o.home ? 'Still signed in' : o.request?.held ? 'No cookie sent' : 'Turned away'),
  held: (o, f) => f.html !== undefined && !!o.request && !o.changed,
  html: lab => `<p class="bi-h bi-where"></p><div class="dstk bi-two"><div data-pg="write">${editor('Your web page')}<div class="bi-go"><button class="btn pri" data-a="lure">Send ${first(lab)} the link</button><p class="bi-say">${first(lab)} is signed in to the shop.</p></div></div>
<div data-pg="see">${browser([['shop', lab.site], ['evil', lab.evilSite]], '<em class="bi-adr"></em>', `<div class="dstk bi-pg"><div data-pg2="own"><b class="bi-logo">${esc(lab.site)}</b><p>Signed in as <b>${esc(lab.data.users[0].name)}</b></p><label>Email<input data-f="email" type="text" inputmode="email" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" data-1p-ignore data-lpignore="true"></label><button class="btn pri" data-a="check">Save</button></div>
<div data-pg2="lure"><p class="bi-hi"></p><button class="btn pri" data-a="click"></button><p class="bi-say">You are ${first(lab)} now. Press it, as a customer would.</p></div>
<div data-pg2="end"><b class="bi-logo"></b><p class="bi-hi" role="status"></p><p class="bi-can"></p><button class="btn" data-a="leave"></button></div></div>`)}</div></div>`,
  wire(box, lab, on) {
    const $ = s => box.querySelector(s), w = lab.data, mail = $('[data-f=email]');
    let form = {}, lured = false;
    const ed = wireEditor($('.kq-ed'), colourHtml, () => { form = { html: ed.get() }; on.type(); });
    const view = (big, small, tab, address) => {
      turnTo(box, big);
      box.querySelectorAll('[data-pg2]').forEach(x => { const yes = x.dataset.pg2 === small; x.classList.toggle('on', yes); x.inert = !yes; });
      box.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('on', x.dataset.tab === tab));
      box.querySelector('[data-tab=evil]').hidden = form.html === undefined;
      $('.bi-where').textContent = big === 'write' ? `Your website, ${w.evil.slice(8)}` : `What ${first(lab)} sees`; $('.bi-adr').textContent = address;
    };
    const lure = () => {
      const p = read(form.html, w);
      if (!p.label) return on.go(); // a picture loads by itself, and an empty page does nothing
      lured = true; view('see', 'lure', 'evil', `${w.evil}/`);
      $('[data-pg2=lure] .bi-hi').textContent = p.head || 'A page without a title'; $('[data-a=click]').textContent = p.label;
      $('[data-a=click]').focus({ preventScroll: true });
    };
    mail.oninput = () => { form = { email: mail.value }; on.type(); }; mail.onkeydown = e => { if (e.key === 'Enter') on.go(); };
    $('[data-a=check]').onclick = $('[data-a=click]').onclick = on.go; $('[data-a=lure]').onclick = lure; $('[data-a=leave]').onclick = on.leave;
    return {
      form: () => form,
      show(f, out) {
        form = f.html === undefined ? { email: f.email } : { html: f.html }; lured = false;
        if (f.html === undefined) { if (mail.value !== f.email) mail.value = f.email; } else ed.set(f.html);
        if (!out) return f.html === undefined ? view('see', 'own', 'shop', w.shop + w.page) : view('write');
        const r = out.request, here = r ? w.shop + r.target : `${w.evil}/`;
        view('see', 'end', f.html === undefined ? 'shop' : 'evil', here);
        $('[data-pg2=end] .bi-logo').textContent = r ? lab.site : lab.evilSite;
        $('[data-pg2=end] .bi-hi').textContent = out.failed || out.codeError ? 'The shop is closed' : r ? out.text || 'An empty page' : 'Nothing happens';
        $('.bi-can').textContent = r ? (out.changed ? `The address is now ${out.email}` : 'The address is the same as before.') : 'No request went to the shop.';
        $('[data-a=leave]').textContent = f.html === undefined ? 'Back to the form' : 'Back to your page';
      },
      sent: () => { if (lured || form.html !== undefined) $('[data-a=leave]').focus({ preventScroll: true }); },
    };
  },
};
