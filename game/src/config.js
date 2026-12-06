// Letter Market — tuning constants. One place for every number the game runs on,
// so the balance (prices, bonuses, events, target) can be read at a glance.
export const CONFIG = {
  rounds: 10,
  startWealth: 100,
  targetWealth: 350,
  rackSize: 7,
  swapCost: 5,
  minWordLength: 3,
  maxWordLength: 8,

  // Length bonus multiplier applied to the sum of the sold letters' prices.
  lengthBonus: { 3: 1.0, 4: 1.2, 5: 1.5, 6: 1.8, 7: 2.2, 8: 2.5 },

  // Market events, keyed by round number (1-based). A boom multiplies every
  // price, a crash divides them. They are announced on screen before the round.
  events: {
    4: { kind: 'boom', label: 'BOOM MARKET', text: 'Boom market! Every letter is worth 50% more this round.', mult: 1.5 },
    7: { kind: 'crash', label: 'MARKET CRASH', text: 'Market crash! Every letter is worth half as much this round.', mult: 0.5 },
    9: { kind: 'boom', label: 'BOOM MARKET', text: 'Boom market! Every letter is worth 50% more this round.', mult: 1.5 },
  },

  // Base price of each letter in dollars. Common letters are cheap, rare ones pay.
  basePrice: {
    A: 3, B: 8, C: 6, D: 5, E: 2, F: 9, G: 7, H: 6, I: 3, J: 14, K: 11,
    L: 4, M: 7, N: 4, O: 3, P: 8, Q: 16, R: 4, S: 3, T: 3, U: 5, V: 12,
    W: 10, X: 15, Y: 8, Z: 16,
  },

  // How often each letter is dealt into a rack (rough English frequency).
  dealWeight: {
    A: 9, B: 2, C: 3, D: 4, E: 12, F: 2, G: 3, H: 2, I: 9, J: 1, K: 1,
    L: 4, M: 2, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 6, T: 9, U: 4, V: 1,
    W: 2, X: 1, Y: 2, Z: 1,
  },

  // Rank titles shown on the end screen, by final wealth.
  ranks: [
    { min: 600, title: 'Market Mogul' },
    { min: 450, title: 'Sharp Trader' },
    { min: 350, title: 'Steady Seller' },
    { min: 250, title: 'Bargain Hunter' },
    { min: 0, title: 'Rookie Trader' },
  ],
};
