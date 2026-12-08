/* ai-explain.js — AI Explain Differently feature */
const AI_CALL_KEY = 'csp-ai-calls';
const AI_CALL_LIMIT = 20;

/* Calls made today, as { day: 'YYYY-MM-DD', n }. A new day starts the count again. */
function callsToday() {
  const today = new Date().toISOString().slice(0, 10);
  try {
    const saved = JSON.parse(localStorage.getItem(AI_CALL_KEY));
    if (saved && saved.day === today) return { day: today, n: saved.n };
  } catch {}
  return { day: today, n: 0 };
}

const FAILURE = {
  429: 'Too many explanations requested — try again in a few minutes.',
};

export function initAIExplain() {
  document.querySelectorAll('.ai-explain-btn[data-topic]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const calls = callsToday();
      if (calls.n >= AI_CALL_LIMIT) {
        showAIOutput(btn, `You've used today's ${AI_CALL_LIMIT} explanations. The limit resets tomorrow.`, 'error');
        return;
      }

      btn.disabled = true;
      const thinking = showThinking(btn);

      try {
        const res = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ topic: btn.dataset.topic })
        });
        if (!res.ok) throw new Error(FAILURE[res.status] || `HTTP ${res.status}`);
        thinking.step('Reading the answer');
        const data = await res.json();
        showAIOutput(btn, data.explanation || 'No explanation generated.', 'success');
        try { localStorage.setItem(AI_CALL_KEY, JSON.stringify({ day: calls.day, n: calls.n + 1 })); } catch {}
      } catch (e) {
        showAIOutput(btn,
          Object.values(FAILURE).includes(e.message) ? e.message : 'Could not load AI explanation. Check your connection and try again.',
          'error');
      } finally {
        thinking.stop();
        btn.disabled = false;
      }
    });
  });
}

/* Ported from Construct "thinking-shimmer": a light sweeps through "Thinking" while the
   request is open, beside the real step and a timer. Steps change only on real events. */
function showThinking(btn) {
  btn.parentElement.querySelector('.ai-explain-output')?.remove();
  const line = document.createElement('div');
  line.className = 'ai-thinking';
  line.setAttribute('role', 'status');
  line.innerHTML = '<span class="ai-thinking-word">Thinking</span><span class="ai-thinking-step"></span><span class="ai-thinking-time">0.0s</span>';
  btn.insertAdjacentElement('afterend', line);
  let stepEl = line.querySelector('.ai-thinking-step');
  const timeEl = line.querySelector('.ai-thinking-time');
  const began = performance.now();
  const tick = setInterval(() => { timeEl.textContent = `${((performance.now() - began) / 1000).toFixed(1)}s`; }, 100);
  const step = text => {
    const fresh = stepEl.cloneNode();
    fresh.textContent = text;
    stepEl.replaceWith(fresh);
    stepEl = fresh;
  };
  step('Asking Claude');
  return { step, stop() { clearInterval(tick); line.remove(); } };
}

function showAIOutput(btn, text, type) {
  let out = btn.parentElement.querySelector('.ai-explain-output');
  if (!out) {
    out = document.createElement('div');
    out.className = 'ai-explain-output';
    btn.insertAdjacentElement('afterend', out);
  }
  out.className = `ai-explain-output callout ${type === 'error' ? 'callout-red' : 'callout-purple'}`;
  out.textContent = '';
  const title = document.createElement('div');
  title.className = 'callout-title';
  title.textContent = type === 'error' ? 'Error' : 'AI explanation';
  const body = document.createElement('p');
  body.textContent = text;
  out.appendChild(title);
  out.appendChild(body);
  out.style.display = 'block';
  out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}
