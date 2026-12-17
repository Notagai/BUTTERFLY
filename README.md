# BUTTERFLY

[Play today's mystery](https://notagai.github.io/BUTTERFLY/)

Five sounds led to a disaster. Four witnesses remember the order correctly. One is lying. Drag sounds into order or tap two to swap, then use **Check order**. There are three guesses. A hint confirms one truthful witness. Sound is optional.

After a win or the third miss, the game reveals the false statement and plays the chain of events from the butterfly to the disaster. Choose any step to revisit it. The game supports keyboard selection with Tab and Enter, Z to undo and F for full screen where available.

## Daily generation

Everyone gets the same case at midnight in Toronto. Each of 6,066 sound sequences uses five distinct sounds with a written cause and effect between each pair. The sequence deck cycles after that, with clues generated from the day. A case has 120 possible orders. Only one fits exactly four statements. None fits all five. Starting orders always need more than one drag or swap.

Progress and guesses use local browser storage. Previous game wins can count toward streaks, but unfinished puzzles from previous versions do not transfer. The game runs entirely in the browser, so clearing its data can reset attempts.

## Development

Open `index.html` or serve this folder with a static HTTP server. No build step or dependencies are required.

- `engine.js` generates the mysteries, clues and narratives.
- `game.js` handles controls, daily progress, sounds and replays.
- `town.js` and `sprites.js` draw the portraits, sound icons and animated scenes.
- `village.css` handles the layout.

Run `node test.js` to check the first full deck, including every timeline, clue consistency, single-move shortcuts and Toronto calendar boundaries.

## Publishing

GitHub Pages serves the root of `gh-pages`. After testing a release on `main`, fast-forward `gh-pages` with `git push origin main:gh-pages`. Assets use relative paths.
