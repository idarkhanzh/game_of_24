/**
 * Game of 24 — Main Game Controller
 * Wires up UI events, card rendering, animations, and game state.
 */

'use strict';

(function () {
  // ─── State ────────────────────────────────────────────────────────────────
  let currentHand = null;    // { cards, values }
  let isAnswerShown = false;
  let dealCount = 0;

  // ─── DOM References ────────────────────────────────────────────────────────
  const cardSlots       = document.querySelectorAll('.card-slot');
  const btnSolved       = document.getElementById('btn-solved');
  const btnShowAnswer   = document.getElementById('btn-show-answer');
  const btnNewCards     = document.getElementById('btn-new-cards');
  const feedbackEl      = document.getElementById('feedback');
  const feedbackText    = document.getElementById('feedback-text');
  const statsCount      = document.getElementById('stat-count');
  const statsSolved     = document.getElementById('stat-solved');

  // ─── Stats ─────────────────────────────────────────────────────────────────
  let totalDealt  = parseInt(localStorage.getItem('g24_dealt')  || '0', 10);
  let totalSolved = parseInt(localStorage.getItem('g24_solved') || '0', 10);

  function saveStats() {
    localStorage.setItem('g24_dealt',  totalDealt);
    localStorage.setItem('g24_solved', totalSolved);
  }

  function renderStats() {
    if (statsCount)  statsCount.textContent  = totalDealt;
    if (statsSolved) statsSolved.textContent = totalSolved;
  }

  // ─── Feedback ──────────────────────────────────────────────────────────────
  const MESSAGES = {
    deal:       'Can you make <strong>24</strong>? Give it a try!',
    try:        'Think it through… there\'s at least one solution.',
    solved:     '🎉 Nice work! Marking this one as solved.',
    answer:     (expr) => `One valid answer: <code>${expr}</code>`,
    newCards:   'Fresh cards! New puzzle, new challenge.',
  };

  function setFeedback(html, type = 'info') {
    feedbackEl.className = `feedback feedback--${type}`;
    feedbackText.innerHTML = html;
    feedbackEl.style.opacity = '0';
    feedbackEl.style.transform = 'translateY(6px)';
    requestAnimationFrame(() => {
      feedbackEl.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
      feedbackEl.style.opacity = '1';
      feedbackEl.style.transform = 'translateY(0)';
    });
  }

  // ─── Card Flip Animation ───────────────────────────────────────────────────
  const FLIP_STAGGER = 120; // ms between each card flip

  function dealCards(hand) {
    currentHand = hand;
    isAnswerShown = false;

    // Reset buttons
    btnSolved.disabled     = false;
    btnShowAnswer.disabled = false;
    btnNewCards.style.display = 'none';
    btnSolved.style.display    = '';
    btnShowAnswer.style.display = '';

    const { cards } = hand;
    const backSVG = window.Deck.renderCardBackSVG();

    // Phase 1: show backs
    cardSlots.forEach((slot, i) => {
      const inner = slot.querySelector('.card-inner');
      const back  = slot.querySelector('.card-back');
      const face  = slot.querySelector('.card-face');

      // Reset flip
      inner.classList.remove('flipped');

      back.innerHTML  = backSVG;
      face.innerHTML  = '';

      // Drop-in animation
      slot.style.opacity   = '0';
      slot.style.transform = 'translateY(-20px) scale(0.92)';
    });

    // Phase 2: drop in staggered, then flip to face
    cards.forEach((card, i) => {
      const slot  = cardSlots[i];
      const inner = slot.querySelector('.card-inner');
      const face  = slot.querySelector('.card-face');

      // Set face content while card is still showing back
      face.innerHTML = window.Deck.renderCardSVG(card);

      setTimeout(() => {
        slot.style.transition = 'opacity 0.3s ease, transform 0.35s cubic-bezier(0.34,1.56,0.64,1)';
        slot.style.opacity   = '1';
        slot.style.transform = 'translateY(0) scale(1)';

        // Flip after drop-in completes
        setTimeout(() => {
          inner.classList.add('flipped');
        }, 300 + i * 40);
      }, i * FLIP_STAGGER);
    });
  }

  // ─── New Hand ──────────────────────────────────────────────────────────────
  function newHand(isFirstDeal = false) {
    dealCount++;
    totalDealt++;
    saveStats();
    renderStats();

    const hand = window.Deck.drawSolvableHand();
    dealCards(hand);

    if (!isFirstDeal) {
      setFeedback(MESSAGES.newCards, 'info');
    } else {
      setFeedback(MESSAGES.deal, 'info');
    }
  }

  // ─── Button Handlers ───────────────────────────────────────────────────────
  btnSolved.addEventListener('click', () => {
    if (!currentHand) return;
    totalSolved++;
    saveStats();
    renderStats();

    btnSolved.disabled     = true;
    btnShowAnswer.disabled = true;
    btnSolved.style.display    = 'none';
    btnShowAnswer.style.display = 'none';
    btnNewCards.style.display  = 'block';

    setFeedback(MESSAGES.solved, 'success');
    triggerSolvedConfetti();
  });

  btnShowAnswer.addEventListener('click', () => {
    if (!currentHand || isAnswerShown) return;
    isAnswerShown = true;

    const expr = window.Solver.solve24(currentHand.values);

    btnSolved.disabled     = true;
    btnShowAnswer.disabled = true;
    btnSolved.style.display    = 'none';
    btnShowAnswer.style.display = 'none';
    btnNewCards.style.display  = 'block';

    setFeedback(MESSAGES.answer(expr || '(no solution found)'), 'answer');
  });

  btnNewCards.addEventListener('click', () => {
    newHand();
  });

  // ─── Confetti burst (CSS-only, no library) ─────────────────────────────────
  function triggerSolvedConfetti() {
    const container = document.getElementById('confetti-container');
    if (!container) return;

    const colors = ['#f9c74f', '#43aa8b', '#f94144', '#577590', '#f8961e', '#90be6d'];
    const count  = 36;

    for (let i = 0; i < count; i++) {
      const dot = document.createElement('div');
      dot.className = 'confetti-dot';
      const angle   = Math.random() * 360;
      const radius  = 60 + Math.random() * 80;
      const dx      = Math.cos(angle * Math.PI / 180) * radius;
      const dy      = -(80 + Math.random() * 60);
      dot.style.cssText = `
        background: ${colors[i % colors.length]};
        left: calc(50% + ${Math.random() * 60 - 30}px);
        top: 50%;
        --dx: ${dx}px;
        --dy: ${dy}px;
        width: ${5 + Math.random() * 6}px;
        height: ${5 + Math.random() * 6}px;
        border-radius: ${Math.random() > 0.5 ? '50%' : '2px'};
        animation-delay: ${Math.random() * 0.15}s;
      `;
      container.appendChild(dot);
      setTimeout(() => dot.remove(), 1200);
    }
  }

  // ─── Init ──────────────────────────────────────────────────────────────────
  renderStats();
  newHand(true);

})();
