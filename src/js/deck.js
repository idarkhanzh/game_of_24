/**
 * Game of 24 — Card Deck Module
 * Handles card generation, deck representation, and SVG card rendering.
 */

'use strict';

const SUITS = ['♠', '♥', '♦', '♣'];
const SUIT_NAMES = ['spades', 'hearts', 'diamonds', 'clubs'];
const RED_SUITS = new Set(['♥', '♦']);

const RANKS = [
  { label: 'A',  value: 1  },
  { label: '2',  value: 2  },
  { label: '3',  value: 3  },
  { label: '4',  value: 4  },
  { label: '5',  value: 5  },
  { label: '6',  value: 6  },
  { label: '7',  value: 7  },
  { label: '8',  value: 8  },
  { label: '9',  value: 9  },
  { label: '10', value: 10 },
  { label: 'J',  value: 11 },
  { label: 'Q',  value: 12 },
  { label: 'K',  value: 13 },
];

/**
 * Create a single card object.
 */
function makeCard(rankIndex, suitIndex) {
  const rank = RANKS[rankIndex];
  const suit = SUITS[suitIndex];
  return {
    label: rank.label,
    value: rank.value,
    suit,
    suitName: SUIT_NAMES[suitIndex],
    isRed: RED_SUITS.has(suit),
    id: `${rank.label}${suit}`,
  };
}

/**
 * Build a full 52-card deck.
 */
function buildDeck() {
  const deck = [];
  for (let s = 0; s < SUITS.length; s++) {
    for (let r = 0; r < RANKS.length; r++) {
      deck.push(makeCard(r, s));
    }
  }
  return deck;
}

/**
 * Shuffle array in place using Fisher-Yates.
 */
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Draw 4 random solvable cards.
 * Retries until a solvable hand is found (almost always within a few attempts).
 * @returns {{ cards: Card[], values: number[] }}
 */
function drawSolvableHand() {
  const { isSolvable } = window.Solver;
  let attempts = 0;

  while (true) {
    attempts++;
    const deck = shuffle(buildDeck());
    const hand = deck.slice(0, 4);
    const values = hand.map(c => c.value);

    if (isSolvable(values)) {
      return { cards: hand, values };
    }

    // Safety valve (should almost never trigger)
    if (attempts > 500) {
      console.warn('Solver: fallback after 500 attempts');
      // Return a guaranteed solvable hand
      return {
        cards: [makeCard(0, 0), makeCard(5, 1), makeCard(11, 2), makeCard(3, 3)],
        values: [1, 6, 12, 4],
      };
    }
  }
}

/**
 * Generate pip layout positions for a card face.
 * Returns an array of [cx, cy] pairs in a 100×140 viewBox.
 */
function pipPositions(value) {
  const L = 28, C = 50, R = 72;
  const T = 28, MT = 48, M = 70, MB = 92, B = 112;

  const layouts = {
    1:  [[C, M]],
    2:  [[C, T], [C, B]],
    3:  [[C, T], [C, M], [C, B]],
    4:  [[L, T], [R, T], [L, B], [R, B]],
    5:  [[L, T], [R, T], [C, M], [L, B], [R, B]],
    6:  [[L, T], [R, T], [L, M], [R, M], [L, B], [R, B]],
    7:  [[L, T], [R, T], [C, MT], [L, M], [R, M], [L, B], [R, B]],
    8:  [[L, T], [R, T], [C, MT], [L, M], [R, M], [C, MB], [L, B], [R, B]],
    9:  [[L, T], [R, T], [L, MT], [R, MT], [C, M], [L, MB], [R, MB], [L, B], [R, B]],
    10: [[L, T], [R, T], [L, MT], [R, MT], [L, MB], [R, MB], [L, B], [R, B], [C, 38], [C, 102]],
  };

  return layouts[value] || layouts[10];
}

/**
 * Render a playing card as an SVG string.
 * @param {Card} card
 * @returns {string} SVG markup
 */
function renderCardSVG(card) {
  const color = card.isRed ? '#C0392B' : '#1a1a2e';
  const label = card.label;
  const suit = card.suit;

  let centerContent = '';

  if (['J', 'Q', 'K', 'A'].includes(label)) {
    // Face / ace — large centered symbol
    const faceSymbols = { J: '♞', Q: '♛', K: '♚', A: suit };
    const sym = faceSymbols[label];
    const fontSize = label === 'A' ? 38 : 32;
    centerContent = `
      <text x="50" y="82" text-anchor="middle" dominant-baseline="middle"
        font-size="${fontSize}" fill="${color}" font-family="Georgia,serif"
        filter="url(#shadow)">${sym}</text>
    `;
    if (label !== 'A') {
      // Decorative ring
      centerContent += `<circle cx="50" cy="70" r="22" fill="none" stroke="${color}" stroke-width="0.8" opacity="0.25"/>`;
    }
  } else {
    // Number cards — pip layout
    const pips = pipPositions(card.value);
    const pipSvgs = pips.map(([cx, cy]) =>
      `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle"
        font-size="11" fill="${color}" font-family="Georgia,serif">${suit}</text>`
    ).join('\n');
    centerContent = pipSvgs;
  }

  return `
<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" class="card-face-svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="1" stdDeviation="1" flood-opacity="0.15"/>
    </filter>
    <linearGradient id="cardBg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#ffffff;stop-opacity:1"/>
      <stop offset="100%" style="stop-color:#f8f5f0;stop-opacity:1"/>
    </linearGradient>
  </defs>

  <!-- Card body -->
  <rect x="1" y="1" width="98" height="138" rx="6" ry="6"
    fill="url(#cardBg)" stroke="#ddd" stroke-width="0.8"/>

  <!-- Corner rank + suit top-left -->
  <text x="8" y="16" font-size="13" font-weight="700"
    fill="${color}" font-family="Georgia,serif">${label}</text>
  <text x="8" y="27" font-size="9"
    fill="${color}" font-family="Georgia,serif">${suit}</text>

  <!-- Corner rank + suit bottom-right (rotated) -->
  <text x="92" y="124" font-size="13" font-weight="700"
    fill="${color}" font-family="Georgia,serif" text-anchor="middle"
    transform="rotate(180,92,124)">${label}</text>
  <text x="92" y="115" font-size="9"
    fill="${color}" font-family="Georgia,serif" text-anchor="middle"
    transform="rotate(180,92,115)">${suit}</text>

  <!-- Center content (pips or face symbol) -->
  ${centerContent}
</svg>
  `.trim();
}

/**
 * Render card back SVG.
 */
function renderCardBackSVG() {
  return `
<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg" class="card-back-svg">
  <defs>
    <linearGradient id="backGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#1a3a5c"/>
      <stop offset="100%" style="stop-color:#0d2137"/>
    </linearGradient>
    <pattern id="dots" x="0" y="0" width="8" height="8" patternUnits="userSpaceOnUse">
      <circle cx="4" cy="4" r="1" fill="rgba(255,255,255,0.07)"/>
    </pattern>
  </defs>
  <rect x="1" y="1" width="98" height="138" rx="6" ry="6"
    fill="url(#backGrad)" stroke="#0a1a2e" stroke-width="0.8"/>
  <rect x="1" y="1" width="98" height="138" rx="6" ry="6" fill="url(#dots)"/>
  <rect x="7" y="7" width="86" height="126" rx="4" ry="4"
    fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1"/>
  <text x="50" y="76" text-anchor="middle" dominant-baseline="middle"
    font-size="28" font-family="Georgia,serif" fill="rgba(255,255,255,0.15)">24</text>
</svg>
  `.trim();
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { drawSolvableHand, renderCardSVG, renderCardBackSVG };
} else {
  window.Deck = { drawSolvableHand, renderCardSVG, renderCardBackSVG };
}
