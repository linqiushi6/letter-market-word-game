// Letter Market — everything the player sees. Each function paints one part of
// the screen from the game state; main.js owns the state, this file owns the DOM.
import { CONFIG } from './config.js';

const $ = (id) => document.getElementById(id);

export function showScreen(name) {
  for (const screen of ['start', 'game', 'end']) {
    $(`screen-${screen}`).classList.toggle('hidden', screen !== name);
  }
}

export function renderBest(best) {
  $('best-score').textContent = `$${best}`;
  $('end-best').textContent = `$${best}`;
}

export function renderStats(state) {
  $('round-label').textContent = `${state.round} / ${CONFIG.rounds}`;
  $('wealth').textContent = `$${state.wealth}`;
  $('target').textContent = `$${CONFIG.targetWealth}`;
  $('stat-words').textContent = String(state.wordsPlayed);
  $('stat-best').textContent = state.bestWord || '—';
  $('stat-sale').textContent = `$${state.bestSale}`;
}

export function renderEventBanner(event) {
  const banner = $('event-banner');
  if (!event) {
    banner.classList.add('hidden');
    banner.textContent = '';
    return;
  }
  banner.className = `event-banner ${event.kind}`;
  banner.textContent = `★ ${event.label} — ${event.text}`;
}

export function renderTicker(market) {
  const ticker = $('ticker');
  ticker.innerHTML = '';
  for (const { letter, price, change } of market.movers(10)) {
    const chip = document.createElement('span');
    const arrow = change > 0 ? '▲' : change < 0 ? '▼' : '—';
    const cls = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
    chip.innerHTML = `${letter} $${price} <span class="${cls}">${arrow}${Math.abs(change)}</span>`;
    ticker.appendChild(chip);
  }
}

export function renderRack(state, market) {
  const rack = $('rack');
  rack.innerHTML = '';
  state.rack.forEach((letter, index) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'tile' + (state.used[index] ? ' used' : '');
    tile.dataset.index = String(index);
    tile.disabled = state.soldThisRound || state.used[index];
    tile.innerHTML = `<span class="letter">${letter}</span><span class="price">$${market.priceOf(letter)}</span>`;
    rack.appendChild(tile);
  });
}

export function renderTray(state) {
  const tray = $('tray');
  tray.innerHTML = '';
  if (state.tray.length === 0) {
    const empty = document.createElement('span');
    empty.className = 'tray-empty';
    empty.textContent = 'Your word appears here — click tiles or type.';
    tray.appendChild(empty);
  } else {
    state.tray.forEach((picked, pos) => {
      const slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'tray-letter';
      slot.dataset.pos = String(pos);
      slot.title = 'Click to remove this letter';
      slot.innerHTML = `<span class="letter">${picked.letter}</span><span class="price">$${picked.price}</span>`;
      tray.appendChild(slot);
    });
  }
  const preview = $('sell-preview');
  if (state.tray.length === 0) {
    preview.textContent = 'Pick letters to spell a word.';
  } else if (state.soldThisRound) {
    preview.textContent = 'Word sold — see the result below.';
  } else {
    const word = state.tray.map((p) => p.letter).join('');
    const lettersSum = state.tray.reduce((sum, p) => sum + p.price, 0);
    if (state.tray.length < CONFIG.minWordLength) {
      preview.innerHTML = `<strong>${word}</strong> — letters $${lettersSum}. Words need at least ${CONFIG.minWordLength} letters.`;
    } else {
      const bonus = CONFIG.lengthBonus[Math.min(state.tray.length, CONFIG.maxWordLength)];
      const value = Math.round(lettersSum * bonus);
      preview.innerHTML = `<strong>${word}</strong> — letters $${lettersSum} × ${bonus.toFixed(1)} length bonus = sells for <strong>$${value}</strong>`;
    }
  }
}

export function setFeedback(text, kind = 'info') {
  const el = $('feedback');
  el.textContent = text;
  el.className = `feedback ${kind}`;
}

export function setPrompt(text) {
  $('round-prompt').textContent = text;
}

export function renderButtons(state) {
  $('sell-btn').disabled = state.soldThisRound || state.tray.length === 0;
  $('clear-btn').disabled = state.soldThisRound || state.tray.length === 0;
  $('swap-btn').disabled = state.soldThisRound || state.wealth < CONFIG.swapCost;
  $('pass-btn').disabled = state.soldThisRound;
  const next = $('next-btn');
  next.classList.toggle('hidden', !state.soldThisRound);
  next.textContent = state.round >= CONFIG.rounds ? 'See results →' : 'Next round →';
}

export function renderEnd(state, won, rank, best) {
  $('end-title').textContent = won ? 'You beat the market!' : 'Market closed';
  $('end-subtitle').textContent = won
    ? `You reached the $${CONFIG.targetWealth} target — a trader who can spell is a trader who can sell.`
    : `You finished at $${state.wealth}, short of the $${CONFIG.targetWealth} target. The letters will be cheaper tomorrow — try again.`;
  $('final-wealth').textContent = `$${state.wealth}`;
  $('end-rank').textContent = rank;
  $('end-words').textContent = String(state.wordsPlayed);
  $('end-best-word').textContent = state.bestWord || '—';
  $('end-best-sale').textContent = `$${state.bestSale}`;
  renderBest(best);
}
