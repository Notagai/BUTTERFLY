# BUTTERFLY
A deterministic daily game about turning back time to avoid disaster. Try your hand at playing God for an action and see how well you do!

[Play Butterfly Town](https://butterfly-town.vercel.app/)

Six buildings send magic sparks over a mountain valley. Two sparks arriving at the same roof at the same second cause an explosion. The shock wave travels from building to building until the valley is lost.

## Play

Follow the orange sparks back to their senders. Click a building or its name to open its clock. Each row shows a destination, your original arrival time and the other two scheduled arrivals there. Shift all three deliveries by one second earlier, one second later or two seconds later. Avoid every simultaneous arrival across the town.

Each attempt resets the original schedule. Rewind or drag the timeline to investigate. Solve the day to share a spoiler-free score. The archive includes the previous 30 days. Progress stays in the current browser on the current domain.

## Build and test

Open index.html in a modern browser or serve the folder as a static website. No dependencies or build step. The game uses JavaScript, Canvas 2D, Web Audio and local storage.

- engine.js seeds a directed delivery network using the local calendar date. Each building sends and receives three sparks. Only a sender in the earliest clash can prevent it. The generator checks all its candidate shifts and keeps schedules with one solution.
- town.js draws the field, buildings, windmill and blast sprites from reusable shapes.
- game.js animates the timeline, handles clock edits, sound and local scores.
- Run `node test.js` to audit 1,857 dates from November 16, 2026 through December 16, 2031. The test exhaustively checks all 33,426 moves, distinct schedules, a valley-wide initial disaster and exactly one solution per day. Generation continues beyond the tested range.

Deploy index.html, engine.js, town.js and game.js together after any changes.