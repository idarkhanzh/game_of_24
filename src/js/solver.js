/**
 * Game of 24 — Solver Engine
 * Finds a valid mathematical expression using 4 numbers to reach 24.
 * Supports: +, -, *, / and parentheses.
 */

'use strict';

const TARGET = 24;
const EPSILON = 1e-9;

/**
 * Generate all permutations of an array.
 */
function permutations(arr) {
  if (arr.length <= 1) return [arr.slice()];
  const result = [];
  for (let i = 0; i < arr.length; i++) {
    const rest = arr.slice(0, i).concat(arr.slice(i + 1));
    for (const perm of permutations(rest)) {
      result.push([arr[i], ...perm]);
    }
  }
  return result;
}

const OPS = ['+', '-', '*', '/'];

/**
 * Apply operator to two numbers, returns null for division by zero.
 */
function applyOp(a, b, op) {
  switch (op) {
    case '+': return a + b;
    case '-': return a - b;
    case '*': return a * b;
    case '/': return Math.abs(b) < EPSILON ? null : a / b;
  }
}

/**
 * Build a readable expression string.
 */
function buildExpr(a, b, op, exprA, exprB) {
  const needsParenA = (op === '*' || op === '/') && (exprA.includes('+') || exprA.includes('-'));
  const needsParenB = (op === '*' && (exprB.includes('+') || exprB.includes('-')))
    || (op === '/' && (exprB.includes('+') || exprB.includes('-') || exprB.includes('*') || exprB.includes('/')));
  const strA = needsParenA ? `(${exprA})` : exprA;
  const strB = needsParenB ? `(${exprB})` : exprB;
  return `${strA} ${op} ${strB}`;
}

/**
 * Recursive solver: given a list of {value, expr} objects, try all combinations.
 * Returns a valid expression string or null.
 */
function solveList(items) {
  if (items.length === 1) {
    if (Math.abs(items[0].value - TARGET) < EPSILON) {
      return items[0].expr;
    }
    return null;
  }

  for (let i = 0; i < items.length; i++) {
    for (let j = 0; j < items.length; j++) {
      if (i === j) continue;
      const a = items[i];
      const b = items[j];
      const remaining = items.filter((_, idx) => idx !== i && idx !== j);

      for (const op of OPS) {
        const val = applyOp(a.value, b.value, op);
        if (val === null) continue;

        const expr = buildExpr(a.value, b.value, op, a.expr, b.expr);
        const newItems = [...remaining, { value: val, expr }];
        const result = solveList(newItems);
        if (result !== null) return result;
      }
    }
  }

  return null;
}

/**
 * Main solver entry point.
 * @param {number[]} numbers - Array of 4 numbers
 * @returns {string|null} - Valid expression or null if unsolvable
 */
function solve24(numbers) {
  const perms = permutations(numbers);
  const seen = new Set();

  for (const perm of perms) {
    const key = perm.join(',');
    if (seen.has(key)) continue;
    seen.add(key);

    const items = perm.map(n => ({ value: n, expr: String(n) }));
    const result = solveList(items);
    if (result !== null) return result;
  }

  return null;
}

/**
 * Check if a set of 4 numbers has any solution.
 * @param {number[]} numbers
 * @returns {boolean}
 */
function isSolvable(numbers) {
  return solve24(numbers) !== null;
}

// Export for module use (works with both ES modules and global script)
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { solve24, isSolvable };
} else {
  window.Solver = { solve24, isSolvable };
}
