/* flashcards.js — flashcard flip, swipe-to-sort deck, and per-deck state in sessionStorage.
   The deck is ported from Construct "swipe-deck": drag the top card and it follows the
   finger and tilts while a stamp fades in; throw it right for "Know it" (it leaves the
   queue) or left for "Again" (it goes to the back). Let go short and it springs back.
   Tap still flips; Prev/Next/Shuffle and the arrow keys still move through the queue. */

const THROW_DISTANCE = 110; // px past which a release sorts the card
const THROW_SPEED = 0.6;    // px/ms flick that sorts it regardless of distance
const REDUCED = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function initFlashcards(path) {
  /* Loose cards outside a deck just flip. */
  document.querySelectorAll('.flashcard').forEach(card => {
    card.setAttribute('tabindex', '0');
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', 'Flip card');
    if (!card.closest('.flashcard-deck')) card.addEventListener('click', () => card.classList.toggle('flipped'));
  });

  document.querySelectorAll('.flashcard-deck').forEach((deck, deckIdx) => setupDeck(deck, deckIdx, path));
}

function setupDeck(deck, deckIdx, path) {
  const cards = [...deck.querySelectorAll('.flashcard')];
  if (!cards.length) return;
  const storageKey = path ? `csp-deck-${path}-${deckIdx}` : null;

  /* Cards live in a stage so the next one can sit underneath the top one. */
  const stage = document.createElement('div');
  stage.className = 'flashcard-stage';
  cards[0].before(stage);
  cards.forEach(c => stage.append(c));

  cards.forEach(card => {
    const know = document.createElement('span');
    know.className = 'fc-stamp fc-stamp-know';
    know.textContent = 'Know it';
    const again = document.createElement('span');
    again.className = 'fc-stamp fc-stamp-again';
    again.textContent = 'Again';
    card.append(know, again);
  });

  const done = document.createElement('div');
  done.className = 'deck-done';
  done.hidden = true;
  stage.after(done);

  const sort = document.createElement('div');
  sort.className = 'deck-sort';
  sort.innerHTML = '<button type="button" class="deck-again">← Again</button><button type="button" class="deck-know">Know it →</button><span class="deck-tally" aria-live="polite"></span>';
  done.after(sort);
  const tally = sort.querySelector('.deck-tally');

  /* State: queue of card indexes still in play, and the set marked known. */
  let queue = cards.map((_, i) => i);
  let known = [];
  let pos = 0;
  if (storageKey) {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));
      if (typeof saved === 'number') pos = saved;
      else if (saved && Array.isArray(saved.queue)) {
        const valid = i => Number.isInteger(i) && i >= 0 && i < cards.length;
        queue = saved.queue.filter(valid);
        known = (saved.known || []).filter(valid);
        pos = saved.pos || 0;
      }
    } catch {}
  }

  const counter = deck.querySelector('.card-counter');
  const progressBar = deck.querySelector('.deck-progress-bar');
  const save = () => { if (storageKey) sessionStorage.setItem(storageKey, JSON.stringify({ queue, known, pos })); };
  const top = () => cards[queue[pos]];

  function show() {
    if (pos >= queue.length) pos = 0;
    const current = top();
    const under = queue.length > 1 ? cards[queue[(pos + 1) % queue.length]] : null;
    cards.forEach(c => {
      c.classList.remove('flipped', 'is-under', 'is-thrown', 'is-settling', 'is-dragging');
      c.style.transform = '';
      c.style.display = c === current || c === under ? 'block' : 'none';
      c.tabIndex = c === current ? 0 : -1;
      c.querySelectorAll('.fc-stamp').forEach(s => { s.style.opacity = ''; });
    });
    if (under) under.classList.add('is-under');
    stage.style.setProperty('--p', 0);
    done.hidden = queue.length > 0;
    done.textContent = `All ${cards.length} cards marked known. Shuffle to go through them again.`;
    sort.querySelectorAll('button').forEach(b => { b.disabled = !queue.length; });
    if (counter) counter.textContent = queue.length ? `${pos + 1} / ${queue.length}` : `0 / 0`;
    if (progressBar) progressBar.style.width = `${(known.length / cards.length) * 100}%`;
    tally.textContent = `Known ${known.length} of ${cards.length}`;
    save();
  }

  function move(step) {
    if (!queue.length) return;
    pos = (pos + step + queue.length) % queue.length;
    show();
  }

  /* Sort the top card: right = know (leaves the queue), left = again (back of the queue). */
  function sortTop(dir, fromX = 0) {
    if (!queue.length) return;
    const card = top();
    const finish = () => {
      const idx = queue.splice(pos, 1)[0];
      if (dir > 0) known.push(idx);
      else queue.push(idx);
      if (pos >= queue.length) pos = 0;
      show();
    };
    if (REDUCED()) { finish(); return; }
    card.classList.remove('is-dragging', 'is-settling');
    card.classList.add('is-thrown');
    const x = dir * Math.max(window.innerWidth, 600);
    card.style.transform = `translateX(${x}px) rotate(${dir * 18}deg)`;
    stage.style.setProperty('--p', 1);
    card.addEventListener('transitionend', finish, { once: true });
    setTimeout(() => { if (card.classList.contains('is-thrown')) finish(); }, 400);
  }

  /* Pointer drag on the top card. A move under 6px is a tap and flips the card. */
  cards.forEach(card => {
    let startX = 0, startY = 0, x = 0, lastX = 0, lastT = 0, speed = 0, dragging = false, active = false;
    const stamps = () => card.querySelectorAll('.fc-stamp');

    card.addEventListener('pointerdown', e => {
      if (card !== top() || e.button !== 0) return;
      active = true; dragging = false;
      startX = lastX = e.clientX; startY = e.clientY; lastT = e.timeStamp; x = 0; speed = 0;
      card.classList.remove('is-settling');
    });
    card.addEventListener('pointermove', e => {
      if (!active) return;
      const dx = e.clientX - startX;
      if (!dragging) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - startY) > Math.abs(dx)) { active = false; return; } // vertical: let the page scroll
        dragging = true;
        card.setPointerCapture(e.pointerId);
        card.classList.add('is-dragging');
      }
      x = dx;
      const dt = e.timeStamp - lastT;
      if (dt > 0) speed = (e.clientX - lastX) / dt;
      lastX = e.clientX; lastT = e.timeStamp;
      card.style.transform = `translateX(${x}px) rotate(${x / 22}deg)`;
      const [know, again] = stamps();
      know.style.opacity = Math.max(0, Math.min(1, x / THROW_DISTANCE));
      again.style.opacity = Math.max(0, Math.min(1, -x / THROW_DISTANCE));
      stage.style.setProperty('--p', Math.min(1, Math.abs(x) / THROW_DISTANCE));
    });
    const release = () => {
      if (!active) return;
      active = false;
      if (!dragging) return;
      card.classList.remove('is-dragging');
      if (Math.abs(x) > THROW_DISTANCE || Math.abs(speed) > THROW_SPEED) {
        sortTop(Math.sign(Math.abs(x) > THROW_DISTANCE ? x : speed));
      } else {
        card.classList.add('is-settling');
        card.style.transform = '';
        stamps().forEach(s => { s.style.opacity = ''; });
        stage.style.setProperty('--p', 0);
      }
    };
    card.addEventListener('pointerup', release);
    card.addEventListener('pointercancel', release);
    card.addEventListener('click', () => {
      if (dragging) { dragging = false; return; }
      card.classList.toggle('flipped');
    });

    /* Space/Enter flip, ← → move through the queue. */
    card.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        card.classList.toggle('flipped');
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        move(e.key === 'ArrowLeft' ? -1 : 1);
        setTimeout(() => top()?.focus(), 10);
      }
    });
  });

  sort.querySelector('.deck-again').addEventListener('click', () => sortTop(-1));
  sort.querySelector('.deck-know').addEventListener('click', () => sortTop(1));
  deck.querySelector('.prev-btn')?.addEventListener('click', () => move(-1));
  deck.querySelector('.next-btn')?.addEventListener('click', () => move(1));
  deck.querySelector('.shuffle-btn')?.addEventListener('click', () => {
    queue = cards.map((_, i) => i);
    for (let i = queue.length - 1; i > 0; i--) { // Fisher-Yates
      const j = Math.floor(Math.random() * (i + 1));
      [queue[i], queue[j]] = [queue[j], queue[i]];
    }
    known = [];
    pos = 0;
    show();
  });

  /* Keyboard hint label in the deck-nav bar (desktop only — hidden on mobile via CSS) */
  const deckNav = deck.querySelector('.deck-nav');
  if (deckNav && !deckNav.querySelector('.deck-kbd-hints')) {
    const hints = document.createElement('span');
    hints.className = 'deck-kbd-hints';
    hints.innerHTML = 'Keyboard: <kbd>←</kbd> <kbd>→</kbd> navigate · <kbd>Space</kbd> flip';
    deckNav.appendChild(hints);
  }

  show();
}
