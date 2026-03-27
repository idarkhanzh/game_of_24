# 🃏 Game of 24 — by AZ

> The classic 24 card puzzle, beautifully crafted for the web.

![Game of 24 Screenshot](https://img.shields.io/badge/status-ready_to_play-43aa8b?style=for-the-badge)
![License](https://img.shields.io/badge/license-MIT-c9a84c?style=for-the-badge)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-577590?style=for-the-badge)

---

## What is the Game of 24?

Four playing cards are dealt. Using **all four card values** and any combination of:

```
+   −   ×   ÷   ( )
```

…you must produce the result **24**.

| Card | Value |
|------|-------|
| Ace  | 1     |
| 2–10 | Face value |
| Jack | 11    |
| Queen | 12   |
| King | 13    |

**Example:** Cards `3  8  3  8` → `8 / (3 - 8/3)` = **24** ✓

---

## Features

- 🎴 **Realistic SVG playing cards** with pip layouts for number cards and symbol faces for royals
- 🔄 **Card flip animation** with staggered drop-in effect on each new deal
- 🧠 **Smart solver engine** — only deals hands that have at least one valid solution
- 💡 **Show Answer** reveals a verified correct expression
- 🎉 **Confetti burst** when you mark a hand as Solved
- 📊 **Persistent stats** (dealt / solved) saved via localStorage
- 📱 **Responsive design** — works beautifully on mobile and desktop
- ⚡ **Zero dependencies** — pure HTML, CSS, and JavaScript; no build step required

---

## Project Structure

```
game-of-24/
├── index.html              # Entry point
├── src/
│   ├── css/
│   │   └── styles.css      # All styles (CSS variables, animations, layout)
│   └── js/
│       ├── solver.js       # 24-solver engine (combinatorial search)
│       ├── deck.js         # Card generation and SVG rendering
│       └── game.js         # Game controller (UI, events, state)
├── README.md
└── LICENSE
```

---

## Quick Start

### Option A — Open directly in browser

No server needed. Simply open `index.html` in any modern browser:

```bash
# macOS
open index.html

# Linux
xdg-open index.html

# Windows
start index.html
```

### Option B — Local dev server (recommended)

Any static file server works. Examples:

```bash
# Python (built-in)
python3 -m http.server 8080

# Node.js (npx, no install needed)
npx serve .

# VS Code
# Install "Live Server" extension, then right-click index.html → Open with Live Server
```

Then open: **http://localhost:8080**

### Option C — Deploy to GitHub Pages

1. Push this repository to GitHub
2. Go to **Settings → Pages**
3. Set source to `main` branch, root `/`
4. Your game is live at `https://yourusername.github.io/game-of-24/`

---

## How to Play

1. **Four cards appear** in a 2×2 grid on a green felt table.
2. **Figure out** a mathematical expression using all four values that equals **24**.
3. Press **✓ Solved** if you worked it out — your score goes up!
4. Press **💡 Show Answer** if you're stuck — one valid expression will appear.
5. Press **🃏 New Cards** to get a fresh hand and repeat.

---

## Technical Notes

### Solver Algorithm

The solver in `src/js/solver.js` uses an exhaustive combinatorial search:

1. Generate all **permutations** of the 4 numbers (4! = 24 orderings)
2. For each ordering, try all **pairs** of numbers and all 4 operators (+, −, ×, ÷)
3. Replace the pair with the result and recurse on the remaining 3, then 2, then 1 number
4. If the final value is within `1e-9` of 24, a solution is found

This correctly handles **all possible parenthesization** patterns because each recursive step effectively inserts a pair of parentheses around the two numbers being combined.

Floating-point division uses an epsilon comparison to avoid precision issues (e.g., `8/(3-8/3)` = 24 exactly in real arithmetic).

### Card Generation

- A full 52-card deck is built and shuffled via **Fisher-Yates** on each deal.
- The top 4 cards are drawn; if the hand is unsolvable, the deck is re-shuffled.
- In practice, ~80% of random 4-card hands from a standard deck are solvable, so this almost always succeeds on the first or second attempt.

### Card Rendering

Cards are rendered as **inline SVG** with:
- Accurate **pip layouts** for number cards (2–10)
- **Symbol faces** for Ace, Jack, Queen, King
- Corner rank + suit labels (top-left and bottom-right, rotated)
- A decorative **card back** with dot pattern

---

## Browser Compatibility

| Browser | Minimum version |
|---------|----------------|
| Chrome  | 80+ |
| Firefox | 75+ |
| Safari  | 13.1+ |
| Edge    | 80+ |

Requires: CSS custom properties, CSS 3D transforms, SVG, ES6.

---

## Customization

### Change the target number

In `src/js/solver.js`, update:

```js
const TARGET = 24; // Change to any target you like
```

### Adjust card flip speed

In `src/js/game.js`:

```js
const FLIP_STAGGER = 120; // milliseconds between each card flip
```

In `src/css/styles.css`:

```css
.card-inner {
  transition: transform 0.6s cubic-bezier(0.4, 0, 0.2, 1); /* flip duration */
}
```

### Color palette

All colors are CSS custom properties in `src/css/styles.css`:

```css
:root {
  --bg-deep:   #0d1b2a;  /* page background */
  --bg-felt:   #0e4d2f;  /* card table green */
  --gold:      #c9a84c;  /* primary accent */
  /* … */
}
```

---

## License

MIT © AZ

Feel free to fork, modify, and use this project freely.

---

*Made with ♠ ♥ ♦ ♣ and a love for mental math.*
