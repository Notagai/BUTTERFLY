# BUTTERFLY

[Play the daily puzzle](https://notagai.github.io/BUTTERFLY/)

Three sparks are heading for the village. Change the plans of six neighbours so the right gifts reach all three rooftops by dusk. The village and jobs change at midnight in Toronto.

## How to play

1. Press **Watch day** or choose a missing gift in the sidebar. **Choose a maker** and **Find supplies** point to suitable jobs. Press **F** or use the full-screen button to expand the game.
2. Tap a building to choose its resident’s one job. A single material supplies one parcel. An arrow uses one parcel from a different building to make a gift. For example, a villager who saves a sheet of paper can help someone else fold a kite. Two paper jobs need two sheets.
3. Use **All jobs** to see every option together. Tap a material to highlight every job that supplies or uses it. The tally updates as you change jobs. Selected jobs stay in place while you edit the rest. Gold signs mark changed jobs. Undo a change or reset the whole plan for free.
4. **Run day** to watch butterflies deliver supplies, carry gifts to the roofs and meet the falling sparks. A single miss starts a chain reaction. Review the report and adjust the plan. The sidebar follows one event at a time. Select an event to pause on it, step forward with **▶│** or return to planning with **↶**. Playback speeds range from 0.5× to 4×.
5. Each distinct changed plan counts once. Retries are unlimited. A hint can diagnose a missing supply or reveal one correct job. Share your score without giving away the solution.

Progress, drafts, past plans, wins and streaks stay in the current browser on the current domain. The new puzzle has its own save slot. Previous days won in the clock version still count toward streaks.

## Development

Open index.html in a modern browser or serve this directory as static files. No dependencies or build step.

- engine.js generates the date’s jobs, assigns one parcel per request, and models the spread of a missed spark. The solver discards boards without a unique solution. The original plan differs from the solution at three to five buildings.
- game.js manages map controls, the planner, the timeline, hints, local records and sound.
- sprites.js builds pixel-art animation strips for couriers, sparks, flames, smoke, blasts and catches at startup. The simulation clock selects each frame during playback and scrubbing.
- town.js animates the weather, deliveries and impacts using Canvas 2D over three illustrated landscapes.
- village.css handles the responsive layout.

Run `node test.js` to enumerate all 729 plans on each of 1,857 dates from November 16, 2026 through December 16, 2031. The audit compares the simulator with an independent inventory check and verifies unique solutions, calendar transitions and the original disaster. Daily generation continues beyond those dates.

## Publishing

GitHub Pages serves the root of the `gh-pages` branch. After testing a release on `main`, fast-forward `gh-pages` to the tested commit with `git push origin main:gh-pages`. All assets use relative paths so the game works under /BUTTERFLY/.

