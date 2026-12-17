# BUTTERFLY

[Play the daily puzzle](https://notagai.github.io/BUTTERFLY/)

Three sparks will hit the village at dusk. Pair up six neighbours to protect all three roofs. A new puzzle arrives at midnight in Toronto.

## How to play

1. Try the practice rescue. Tap the Bakery, pick a pair, and watch Pip send paper to Wren so a kite can catch the spark. Practice never affects your score. Replay it from **How to play**.
2. In the daily puzzle, tap any roof marked **Protect**. Each pair shows who provides an item and who uses it. Selecting a pair changes both jobs together.
3. A neighbour can only do one job. Read the warning before moving someone. A green roof already has help. If you run out of people, try changing a pair on a green roof. **Undo** restores your last plan.
4. When all three roofs are covered, press **Run day**. You can also test unfinished plans, watch the original day for free or jump to any event during the replay. Press **F** for full screen.
5. **All jobs** gives you individual control. An arrow means the job requires that item from another neighbour. Explicit pairs get first pick of their own supplies.

Plans, runs, wins and streaks stay in this browser. Practice is optional and separate.

## Development
- guide.js handles guided practice and two-person rescue previews.


Open index.html in a modern browser or serve this directory as static files. No dependencies or build step.

- engine.js generates the date’s jobs, assigns one parcel per request, and models the spread of a missed spark. The solver discards boards without a unique solution. The original plan differs from the solution at three to five buildings.
- game.js manages map controls, the planner, the timeline, hints, local records and sound.
- sprites.js builds pixel-art animation strips for couriers, sparks, flames, smoke, blasts and catches at startup. The simulation clock selects each frame during playback and scrubbing.
- town.js animates the weather, deliveries and impacts using Canvas 2D over three illustrated landscapes.
- village.css handles the responsive layout.

Run `node test.js` to enumerate all 729 plans on each of 1,857 dates from November 16, 2026 through December 16, 2031. The audit compares the simulator with an independent inventory check and verifies unique solutions, calendar transitions and the original disaster. Daily generation continues beyond those dates.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. After testing a release on `main`, fast-forward `gh-pages` to the tested commit with `git push origin main:gh-pages`. All assets use relative paths so the game works under /BUTTERFLY/.
