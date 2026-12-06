// Letter Market — the game itself. A word game where every letter is a stock:
// spell a word from your rack, sell it for its letters' prices, and time the
// market over 10 rounds to reach the target wealth.
import { CONFIG } from './config.js';
import { Market, dealRack } from './market.js';
import { isWord } from './words.js';
import { sfx } from './audio.js';
import { attachKeyboard, attachTileClicks } from './input.js';
import {
  renderBest,
  renderButtons,
  renderEnd,
  renderEventBanner,
  renderRack,
  renderStats,
  renderTicker,
  renderTray,
  setFeedback,
  setPrompt,
  showScreen,
} from './render.js';

const BEST_KEY = 'letter-market-best';

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) ?? 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Private mode or storage blocked: the game still plays, the best just is not kept.
  }
}

function rankFor(wealth) {
  for (const rank of CONFIG.ranks) {
    if (wealth >= rank.min) return rank.title;
  }
  return 'Rookie Trader';
}

const state = {
  screen: 'start',
  round: 1,
  wealth: CONFIG.startWealth,
  rack: [],
  used: [],
  tray: [],
  soldThisRound: false,
  wordsPlayed: 0,
  bestWord: '',
  bestSale: 0,
  market: new Market(),
  best: loadBest(),
};

function paint() {
  renderStats(state);
  renderTicker(state.market);
  renderRack(state, state.market);
  renderTray(state);
  renderButtons(state);
}

function beginRound() {
  const event = state.market.tick(state.round);
  state.rack = dealRack(CONFIG.rackSize);
  state.used = state.rack.map(() => false);
  state.tray = [];
  state.soldThisRound = false;
  renderEventBanner(event);
  setPrompt(
    event
      ? `Round ${state.round} of ${CONFIG.rounds} — ${event.label}! ${event.text}`
      : `Round ${state.round} of ${CONFIG.rounds} — form a word and sell it!`,
  );
  setFeedback('Form a word from your rack, then sell it.', 'info');
  paint();
}

function startGame() {
  state.round = 1;
  state.wealth = CONFIG.startWealth;
  state.wordsPlayed = 0;
  state.bestWord = '';
  state.bestSale = 0;
  state.market = new Market();
  state.screen = 'game';
  showScreen('game');
  beginRound();
  sfx.round();
}

function pickTile(index) {
  if (state.soldThisRound || state.used[index]) return;
  if (state.tray.length >= CONFIG.maxWordLength) {
    setFeedback(`Words are at most ${CONFIG.maxWordLength} letters long.`, 'bad');
    sfx.error();
    return;
  }
  state.used[index] = true;
  state.tray.push({ letter: state.rack[index], price: state.market.priceOf(state.rack[index]) });
  sfx.click();
  paint();
}

function pickLetter(letter) {
  const index = state.rack.findIndex((rackLetter, i) => rackLetter === letter && !state.used[i]);
  if (index !== -1) pickTile(index);
}

function removeTrayLetter(pos) {
  if (state.soldThisRound) return;
  const [picked] = state.tray.splice(pos, 1);
  if (!picked) return;
  const rackIndex = state.rack.findIndex(
    (letter, i) => letter === picked.letter && state.used[i],
  );
  if (rackIndex !== -1) state.used[rackIndex] = false;
  sfx.click();
  paint();
}

function clearTray() {
  if (state.soldThisRound || state.tray.length === 0) return;
  state.tray = [];
  state.used = state.rack.map(() => false);
  paint();
}

function sellWord() {
  if (state.soldThisRound) return;
  const word = state.tray.map((p) => p.letter).join('');
  if (state.tray.length < CONFIG.minWordLength) {
    setFeedback(`Too short — words need at least ${CONFIG.minWordLength} letters.`, 'bad');
    sfx.error();
    return;
  }
  if (!isWord(word)) {
    setFeedback(`"${word}" is not in the dictionary — try another word.`, 'bad');
    sfx.error();
    return;
  }
  const lettersSum = state.tray.reduce((sum, p) => sum + p.price, 0);
  const bonus = CONFIG.lengthBonus[Math.min(state.tray.length, CONFIG.maxWordLength)];
  const value = Math.round(lettersSum * bonus);
  state.wealth += value;
  state.wordsPlayed += 1;
  if (value > state.bestSale) {
    state.bestSale = value;
    state.bestWord = word;
  }
  state.soldThisRound = true;
  const bonusNote = bonus > 1 ? ` (letters $${lettersSum} × ${bonus.toFixed(1)} length bonus)` : '';
  setFeedback(`Sold ${word} for $${value}!${bonusNote}`, 'good');
  sfx.sell();
  paint();
}

function passRound() {
  if (state.soldThisRound) return;
  state.tray = [];
  state.used = state.rack.map(() => false);
  state.soldThisRound = true;
  setFeedback(`Passed round ${state.round} — no sale this round.`, 'info');
  paint();
}

function swapRack() {
  if (state.soldThisRound) return;
  if (state.wealth < CONFIG.swapCost) {
    setFeedback(`Swapping the rack costs $${CONFIG.swapCost} — you only have $${state.wealth}.`, 'bad');
    sfx.error();
    return;
  }
  state.wealth -= CONFIG.swapCost;
  state.rack = dealRack(CONFIG.rackSize);
  state.used = state.rack.map(() => false);
  state.tray = [];
  setFeedback(`New rack dealt for $${CONFIG.swapCost}.`, 'info');
  sfx.click();
  paint();
}

function nextRound() {
  if (state.round >= CONFIG.rounds) {
    endGame();
    return;
  }
  state.round += 1;
  beginRound();
  sfx.round();
}

function endGame() {
  const won = state.wealth >= CONFIG.targetWealth;
  if (state.wealth > state.best) {
    state.best = state.wealth;
    saveBest(state.best);
  }
  state.screen = 'end';
  showScreen('end');
  renderEnd(state, won, rankFor(state.wealth), state.best);
  if (won) sfx.win();
  else sfx.lose();
}

function backToStart() {
  state.screen = 'start';
  showScreen('start');
  renderBest(state.best);
}

// ---- wiring ----
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('again-btn').addEventListener('click', backToStart);
document.getElementById('sell-btn').addEventListener('click', sellWord);
document.getElementById('clear-btn').addEventListener('click', clearTray);
document.getElementById('swap-btn').addEventListener('click', swapRack);
document.getElementById('pass-btn').addEventListener('click', passRound);
document.getElementById('next-btn').addEventListener('click', nextRound);
document.getElementById('sound-btn').addEventListener('click', (event) => {
  const muted = sfx.toggleMute();
  event.currentTarget.textContent = muted ? 'Sound: off' : 'Sound: on';
});

attachTileClicks(pickTile, removeTrayLetter);
attachKeyboard((key) => {
  if (state.screen !== 'game') return;
  if (key.type === 'letter') pickLetter(key.letter);
  else if (key.type === 'enter') {
    if (state.soldThisRound) nextRound();
    else sellWord();
  } else if (key.type === 'backspace') {
    removeTrayLetter(state.tray.length - 1);
  } else if (key.type === 'escape') {
    clearTray();
  }
});

// ---- boot ----
renderBest(state.best);
showScreen('start');
