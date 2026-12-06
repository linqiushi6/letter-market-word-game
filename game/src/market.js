// Letter Market — the price engine. Every letter has a price that drifts each
// round like a tiny stock market, so the same word is worth a different amount
// depending on when you sell it. Volatility grows as the rounds go on.
import { CONFIG } from './config.js';

const LETTERS = Object.keys(CONFIG.basePrice);

export class Market {
  constructor() {
    this.price = {};
    this.previous = {};
    for (const letter of LETTERS) {
      this.price[letter] = CONFIG.basePrice[letter];
      this.previous[letter] = CONFIG.basePrice[letter];
    }
    this.event = null;
  }

  // Move every price one step. `round` is 1-based; later rounds swing harder.
  // Returns the market event for this round, if any.
  tick(round) {
    this.previous = { ...this.price };
    const volatility = 0.12 + round * 0.02;
    for (const letter of LETTERS) {
      const drift = 1 + (Math.random() * 2 - 1) * volatility;
      const next = Math.max(1, Math.round(this.price[letter] * drift));
      this.price[letter] = next;
    }
    const event = CONFIG.events[round] ?? null;
    if (event) {
      for (const letter of LETTERS) {
        this.price[letter] = Math.max(1, Math.round(this.price[letter] * event.mult));
      }
    }
    this.event = event;
    return event;
  }

  priceOf(letter) {
    return this.price[letter];
  }

  // Price change since last round, for the ticker arrows.
  changeOf(letter) {
    return this.price[letter] - this.previous[letter];
  }

  // The letters whose prices moved most, for the ticker strip.
  movers(count = 10) {
    return [...LETTERS]
      .map((letter) => ({ letter, price: this.price[letter], change: this.changeOf(letter) }))
      .sort((a, b) => Math.abs(b.change) - Math.abs(a.change))
      .slice(0, count);
  }
}

// Deal a fresh rack of letters, weighted by English frequency, but always
// playable: at most 2 copies of any letter, and 2 to 3 vowels, so a rack
// almost always holds at least one word.
const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);

export function dealRack(size) {
  const bag = [];
  for (const [letter, weight] of Object.entries(CONFIG.dealWeight)) {
    for (let i = 0; i < weight; i++) bag.push(letter);
  }
  const counts = {};
  const rack = [];
  while (rack.length < size) {
    const letter = bag[Math.floor(Math.random() * bag.length)];
    if ((counts[letter] ?? 0) >= 2) continue;
    rack.push(letter);
    counts[letter] = (counts[letter] ?? 0) + 1;
  }
  const vowels = rack.filter((letter) => VOWELS.has(letter)).length;
  if (vowels < 2 || vowels > 3) {
    // Swap one tile to fix the vowel balance, keeping the duplicate cap.
    const swapOut = rack.findIndex((letter) =>
      vowels < 2 ? !VOWELS.has(letter) : VOWELS.has(letter),
    );
    const pool = bag.filter((letter) =>
      vowels < 2 ? VOWELS.has(letter) : !VOWELS.has(letter),
    );
    if (swapOut !== -1) {
      const replacement = pool[Math.floor(Math.random() * pool.length)];
      if ((counts[replacement] ?? 0) < 2) {
        counts[rack[swapOut]] -= 1;
        rack[swapOut] = replacement;
        counts[replacement] = (counts[replacement] ?? 0) + 1;
      }
    }
  }
  return rack;
}
