# BUTTERFLY
A deterministic daily game about turning back time to avoid disaster. Try your hand at playing God for an action and see how well you do!

[Play Butterfly Town](https://butterfly-town.vercel.app/)

Six buildings send magic sparks over a mountain valley. Two sparks arriving at the same roof at the same second cause an explosion. The shock wave travels from building to building until the valley is lost.

## Play

Follow the orange sparks back to their senders. Click a building or its name to open its clock. Each row shows a destination, your original arrival time and the other two scheduled arrivals there. Shift all three deliveries by using one of the three available offsets. Avoid every simultaneous arrival across the town.

Each attempt resets the original schedule. Rewind or drag the timeline to investigate. Solve the day to share a spoiler-free score. A new illustrated town appears at midnight in Toronto. Three scored attempts per day. Progress stays in the current browser on the current domain.

## Build and test

Open index.html in a modern browser or serve the folder as a static website. No dependencies or build step. The game uses JavaScript, Canvas 2D, Web Audio and local storage.

- engine.js seeds a directed delivery network using the Toronto date. Each building sends and receives three sparks. Only a sender in the earliest clash can prevent it. The generator checks all its candidate shifts and keeps schedules with one solution.
- town.js draws sparks, weather and blast effects over three illustrated landscapes.
- game.js animates the timeline, handles clock edits, sound and local scores.
- Run `node test.js` to audit 1,857 dates from November 16, 2026 through December 16, 2031. The test exhaustively checks all 33,426 moves, distinct schedules, a valley-wide initial disaster and exactly one solution per day. Generation continues beyond the tested range.

Deploy index.html, engine.js, town.js game.js and all three JPG files together after any changes.
