// Tutor: ask Claude about the lesson you are on. Two backends:
//   - in a claude.ai artifact, the `sample` capability, which takes any question;
//   - on the public site, api/explain.js, which answers only the starter questions and
//     "why" for a known quiz question, so the site's API key cannot be used as a general model.
// Hidden when neither is available, and always hidden during a practice exam.
// Other modules can open it with: window.dispatchEvent(new CustomEvent('tutor:ask',
//   { detail: { text: 'question text', question: '<objective id>#<quiz index>' } })).
import { cert, FIRST } from './course.js';
import { TUTOR_API, askSite } from './site.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const strip = h => String(h || '').replace(/<(script|style|svg)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/gi, ' ').replace(/\s+/g, ' ').trim();
// Minimal, safe Markdown: escape first, then **bold**, `code`, bullets and numbered lists, paragraphs.
function md(t) {
  const lines = esc(t).split('\n'), out = []; let list = null;
  const inl = s => s.replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
  for (const raw of lines) {
    const l = raw.trimEnd(), b = l.match(/^\s*[-*]\s+(.*)/), n = l.match(/^\s*\d+[.)]\s+(.*)/);
    if (b || n) { const tag = b ? 'ul' : 'ol'; if (list !== tag) { if (list) out.push(`</${list}>`); out.push(`<${tag}>`); list = tag; } out.push(`<li>${inl((b || n)[1])}</li>`); continue; }
    if (list) { out.push(`</${list}>`); list = null; }
    if (l.trim()) out.push(`<p>${inl(l)}</p>`);
  }
  if (list) out.push(`</${list}>`);
  return out.join('');
}

const ASKS = { simpler: 'Explain this more simply', example: 'Give me a real-world example', quiz: 'Quiz me with one question', exam: 'How does this show up on the exam?' };
const RULES = `You are a friendly ${cert.name} (${cert.code}) tutor inside a study app. The learner may be new to ${cert.field}.
Rules:
- Plain language first. Spell out every acronym the first time you use it, for example "ARP (Address Resolution Protocol)".
- Keep answers short: usually 2 to 6 sentences or a short list. Offer to go deeper instead of writing long answers.
- Be accurate to the ${cert.code} objectives. If something is not on the exam, say so briefly. If you are not sure, say so.
- When asked to quiz, ask ONE multiple-choice question with four options and wait for the answer before explaining.
- Use simple Markdown only: **bold**, \`code\`, and "-" bullets. No tables, no headings.
- Do not help with anything unrelated to IT and ${cert.field} study; steer back politely.`;

// Topics for the site's API carry the course, except on Network+ (tools/check.js writes the same names).
const P = FIRST ? '' : `${cert.key}/`;
let sample = null, chats = {}, ctxCache = {}, busy = null;

async function context(route) {
  if (ctxCache[route]) return ctxCache[route];
  let c = `Page: ${route}.`;
  if (route.startsWith('obj-')) {
    const id = route.slice(4), o = cert.objectives.find(x => x.id === id);
    let L = null; try { L = (await cert.lessons[id]()).default; } catch (e) { }
    c = `The learner is on objective ${id.replace('-', '.')}: ${o ? o.title : ''}.\nOfficial objective: ${o ? o.verb : ''}\nOfficial bullets: ${o ? o.bullets.join('; ') : ''}`;
    if (L) c += `\nLesson sections: ${L.sections.map(s => `${s.title}: ${strip(s.html).slice(0, 260)}`).join(' | ')}`.slice(0, 5000);
    if (L && L.traps) c += `\nCommon exam traps: ${L.traps.map(t => strip(Array.isArray(t) ? t.join(' ') : (t.t || t.text || JSON.stringify(t)))).join(' | ')}`.slice(0, 1500);
  } else if (route === 'pbq') c = 'The learner is in the PBQ (performance-based question) lab. Help them reason about the scenario without simply giving the final configuration unless they ask for the answer.';
  else if (route === 'subnet') c = 'The learner is on the subnetting page (question types, drill, calculator, VLSM).';
  return (ctxCache[route] = c);
}

export function initTutor() {
  const fab = document.createElement('button');
  fab.className = 'tu-fab'; fab.hidden = true; fab.type = 'button';
  fab.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/></svg><span>Ask the tutor</span>';
  const pan = document.createElement('div');
  pan.className = 'tu-pan'; pan.hidden = true; pan.setAttribute('role', 'dialog'); pan.setAttribute('aria-label', 'Tutor');
  pan.innerHTML = `<div class="tu-h"><b>Tutor</b><span class="tu-ctx"></span><span style="flex:1"></span><button type="button" class="tu-x" data-a="new" title="Start over">New chat</button><button type="button" class="tu-x" data-a="close" aria-label="Close tutor">×</button></div>
    <div class="tu-log" aria-live="polite"></div>
    <div class="tu-chips">${Object.entries(ASKS).map(([k, c]) => `<button type="button" class="chip" data-ask="${k}">${esc(c)}</button>`).join('')}</div>
    <form class="tu-f"${TUTOR_API ? ' hidden' : ''}><textarea rows="2" placeholder="Ask about this page…" aria-label="Your question"></textarea><button class="btn pri sm" type="submit">Send</button></form>
    <p class="tu-note">Answers come from Claude and can be wrong. Check anything important against the lesson.</p>`;
  document.body.append(fab, pan);
  const log = pan.querySelector('.tu-log'), ta = pan.querySelector('textarea');
  const route = () => (location.hash || '#home').slice(1) || 'home';
  const allowed = r => TUTOR_API ? r.startsWith('obj-') || r === 'subnet' : r.startsWith('obj-') || r === 'pbq' || r === 'subnet' || r === 'ports' || r === 'cards';
  function paint() {
    const r = route(), msgs = chats[r] || [];
    pan.querySelector('.tu-ctx').textContent = r.startsWith('obj-') ? r.slice(4).replace('-', '.') : r === 'pbq' ? 'PBQ lab' : r;
    log.innerHTML = msgs.length ? msgs.map(m => `<div class="tu-m ${m.role}">${m.role === 'user' ? esc(m.content) : md(m.content)}</div>`).join('') : `<p class="tu-empty">${TUTOR_API ? 'Pick a question below about this page.' : 'Ask anything about this page, or pick a starter below.'}</p>`;
    log.scrollTop = log.scrollHeight;
  }
  function sync() {
    const r = route(), ok = (!!sample || !!TUTOR_API) && allowed(r);
    fab.hidden = !ok || !pan.hidden; if (!ok) pan.hidden = true;
    document.body.classList.toggle('has-tutor', (!!sample || !!TUTOR_API) && allowed(r));
  }
  async function ask(text, topic) {
    text = String(text || '').trim(); if (!text || !(sample || (TUTOR_API && topic))) return;
    const r = route(); chats[r] = chats[r] || [];
    if (busy) busy.abort();
    chats[r].push({ role: 'user', content: text }, { role: 'assistant', content: 'Thinking…' });
    paint();
    const ctl = new AbortController(); busy = ctl;
    if (!sample) {
      const m = chats[r][chats[r].length - 1];
      try { m.content = await askSite(topic, ctl.signal); }
      catch (e) { m.content = e.name === 'AbortError' ? 'Stopped.' : e.message; }
      finally { if (busy === ctl) busy = null; if (route() === r) paint(); }
      return;
    }
    const ctx = await context(r);
    const hist = chats[r].slice(0, -1).slice(-12);
    const msgs = hist.map((m, i) => i === 0 ? { role: 'user', content: `${RULES}\n\nContext from the study app:\n${ctx}\n\nLearner: ${m.content}` } : m);
    const last = chats[r][chats[r].length - 1];
    try {
      const res = await sample(msgs, { signal: ctl.signal, cache: false, modelTier: 'default', onText: ({ text: t }) => { last.content = t || 'Thinking…'; if (route() === r) paint(); } });
      last.content = res.text || last.content;
    } catch (e) {
      if (e && e.name === 'AbortError') { if (last.content === 'Thinking…') last.content = 'Stopped.'; return; }
      last.content = e && e.code === 'rate_limited' ? 'The tutor is busy right now. Try again in a minute.' : e && e.code === 'not_granted' ? 'The tutor needs your permission to use Claude. Try again and allow it when asked.' : 'Something went wrong reaching the tutor. Try again.';
    } finally { if (busy === ctl) busy = null; if (route() === r) paint(); }
  }
  fab.onclick = () => { pan.hidden = false; fab.hidden = true; paint(); ta.focus(); };
  pan.querySelector('[data-a=close]').onclick = () => { pan.hidden = true; sync(); };
  pan.querySelector('[data-a=new]').onclick = () => { if (busy) busy.abort(); chats[route()] = []; paint(); };
  pan.querySelectorAll('.tu-chips .chip').forEach(b => b.onclick = () => ask(b.textContent, `${P}${route()}|${b.dataset.ask}`));
  pan.querySelector('form').onsubmit = e => { e.preventDefault(); const t = ta.value; ta.value = ''; ask(t); };
  ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); pan.querySelector('form').requestSubmit(); } };
  window.addEventListener('tutor:ask', e => { if (!(sample || TUTOR_API) || !allowed(route())) return; pan.hidden = false; fab.hidden = true; ask(e.detail.text, `why|${P}${e.detail.question}`); });
  window.addEventListener('hashchange', () => { if (busy) { busy.abort(); busy = null; } sync(); if (!pan.hidden) paint(); });
  if (!TUTOR_API) (async () => {
    for (let i = 0; i < 40 && !(window.claude && window.claude.use); i++) await new Promise(r => setTimeout(r, 250));
    if (!window.claude || !window.claude.use) return;
    try { sample = await window.claude.use('sample'); } catch (e) { sample = null; }
    sync();
  })();
  sync();
}
