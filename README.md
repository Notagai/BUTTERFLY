# BUTTERFLY · The falling lantern

[Play the village](https://notagai.github.io/BUTTERFLY/)

The market is burning. Turn back the clock and help a passing cart catch a bucket of water, then a falling lantern. The cart needs to be directly underneath each drop at the right second.

## Playing

Rewind the fire, then choose a name in the scene or its entry in the sidebar. The rooster changes the departure time. The cat and dog change how long the driver waits. The wheel and bell change when the water and lantern fall.

Choose up to three changes at a time. An edit returns the clock to the affected moment. You can pause, drag the timeline in either direction, change playback speed or watch the outcome. Ghost superimposes the original cart. Undo and Original day let you explore other outcomes. Press Space to play or pause, Z to undo and F for full screen where supported.

## The daily simulation

Every day at midnight in Toronto the village gets new timings, a new set of possible changes and a rotating backdrop. The story is the same each day. The generator checks all 131 available plans and accepts timelines with exactly one rescue that requires three edits.

The current plan, hints, alternate endings watched and successful rescue are stored in the browser. Prior wins count toward streaks. Drafts from the old puzzles stay separate.

## Development

Open `index.html` directly or serve the repository root as a static site. No build or dependencies are needed.

- `engine.js` generates scenarios and computes the event times and cart position.
- `game.js` handles the timeline, editing, sound, controls and saves.
- `town.js` draws the street, animals, cart, mill and bell from the current simulation time.
- `sprites.js` builds pixel animation strips for the butterfly, fire, smoke and sparks.
- `village.css` handles desktop and phone layouts.

Run `node test.js` to check 1,096 days of solutions, cart positions, timing and calendar boundaries.

GitHub Pages serves the root of `gh-pages`. After testing on `main`, fast-forward `gh-pages` with `git push origin main:gh-pages`.
