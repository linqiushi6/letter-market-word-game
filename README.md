# Letter Market

[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/linqiushi6/letter-market-word-game/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/linqiushi6/letter-market-word-game/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

A word game where every letter is a stock. Spell a word from your rack, sell
it for its letters' prices, and time the market over 10 rounds to reach the
target wealth of $350. Built for [make.fun's "Build a Word Game People Want to
Play" bounty](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

## How to play

1. Each round you get a rack of 7 letter tiles. Every letter has a market
   price that ticks up and down between rounds.
2. Spell a word from your rack — click tiles or type the letters. A valid word
   sells for the sum of its letters' prices, times a length bonus (longer
   words pay more).
3. Watch the market. Prices drift every round, and some rounds are a boom
   (prices ×1.5) or a crash (prices ×0.5). Sell a pricey word in a boom and
   you get rich; hold a good word into a crash and it is worth half.
4. 10 rounds. Reach $350 by the end of round 10 to win. You start with $100.

The twist: the dictionary never changes, but the value of every word does. A
plain word like CAT can out-earn a clever one if its letters are hot — the
game is half vocabulary, half timing the market.

Controls: click tiles or type letters to spell · Enter sells the word ·
Backspace removes a letter · Esc clears the word · mouse for all buttons.
Sound effects are synthesized with WebAudio (no audio files) and can be muted.

## How to run

No build step, no network. Serve `game/` with any static server and open
`index.html` in desktop Chrome, for example:

```sh
python3 -m http.server 8080 --directory game
# open http://localhost:8080
```

## Layout

- `game/index.html` — the page: start screen, game screen, end screen.
- `game/style.css` — all styling.
- `game/src/config.js` — tuning: rounds, target, prices, bonuses, events.
- `game/src/market.js` — the price engine and rack dealing.
- `game/src/words.js` — the hand-written dictionary (1,825 common words).
- `game/src/render.js` — everything the player sees.
- `game/src/input.js` — keyboard and mouse input.
- `game/src/audio.js` — synthesized sound effects (WebAudio oscillators).
- `game/src/main.js` — game flow: rounds, selling, winning and losing.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` (Node 22, standard library only).
- `screenshots/` — three real renders of the game in a browser.
- `vendor/makefun-game.ts` — make.fun's dossier library, unchanged from the kit.

## License

MIT — see `LICENSE`.
