# BUTTERFLY

[Play the daily puzzle](https://notagai.github.io/BUTTERFLY/)

Pick three signs that use all six building names once. Each butterfly protects the two roofs on its sign. Your third pick checks the answer. A check mark shows a protected roof, a number shows an overlap, and an exclamation mark shows a missed roof.

Tap a gold sign to take back a butterfly or use Undo. Hint suggests one move. You can play at your own pace and retry as often as you like. Press F for full screen where available or Z to undo.

## Daily puzzle

Everyone gets the same puzzle at midnight in Toronto. The deck contains 3,840 distinct boards. Each has exactly one winning set of three signs, in any order. Progress, hints and tries stay in local browser storage. Previous village wins count toward streaks. Unfinished plans from older game modes do not transfer.

## Development

Open `index.html` directly or serve this directory with a static HTTP server. There is no build step.

- `engine.js` generates the deck and checks roof coverage.
- `game.js` handles input, feedback, daily progress and sound.
- `town.js` and `sprites.js` animate the butterflies, weather and impacts on the illustrated map.
- `village.css` lays out the map and sidebar.

Run `node test.js` to check all 76,800 three-sign combinations against an independent solver, every winning order and the daily reset times.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. After testing a release on `main`, fast-forward `gh-pages` to the tested commit with `git push origin main:gh-pages`. All assets use relative paths.
