// Letter Market — keyboard and mouse input. The game plays with clicks and
// with the keyboard: type letters to spell, Enter to sell, Backspace to undo,
// Escape to clear the word.
export function attachTileClicks(onTile, onTrayLetter) {
  document.getElementById('rack').addEventListener('click', (event) => {
    const tile = event.target.closest('.tile');
    if (tile) onTile(Number(tile.dataset.index));
  });
  document.getElementById('tray').addEventListener('click', (event) => {
    const slot = event.target.closest('.tray-letter');
    if (slot) onTrayLetter(Number(slot.dataset.pos));
  });
}

export function attachKeyboard(onKey) {
  document.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (/^[a-zA-Z]$/.test(key)) {
      onKey({ type: 'letter', letter: key.toUpperCase() });
    } else if (key === 'Enter') {
      event.preventDefault();
      onKey({ type: 'enter' });
    } else if (key === 'Backspace') {
      event.preventDefault();
      onKey({ type: 'backspace' });
    } else if (key === 'Escape') {
      onKey({ type: 'escape' });
    }
  });
}
