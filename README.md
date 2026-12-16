# BUTTERFLY
A deterministic daily game about turning back time to avoid disaster. Try your hand at playing God for an action and see how well you do!

[Play the daily puzzle](https://butterfly-daily-c4caius-1877.vercel.app/)

Seven drivers. Twelve intersections. One departure you can change.

Watch the morning rush, then tap a red timeline marker to rewind to a jam. When two vehicles arrive together, one waits a second. That changes every downstream arrival for that driver. Which departure could you delay to prevent the whole chain?

## Play

1. Watch the original run. Pause, scrub or change playback speed. Open **Jam log** to compare planned arrival times with actual jams.
2. Pick a vehicle on the map or use the letter buttons. Choose a delay and run the change. Each attempt uses the original schedule as its starting point.
3. Clear every jam. Compare both trips in sync, share a spoiler-free score or play one of the previous 30 dates.

Everyone playing the same local calendar date gets the same puzzle. Reopen the game or select Today in the archive after midnight. Scores, hints and attempts stay in this browser.

## Run and verify

Open index.html in a current browser or serve the folder as static files. No packages, keys or build step are needed. Run `node test.js` to audit 1,857 dates from November 16, 2026 through December 16, 2031.

- engine.js generates a shuffled weekly sequence of drivers, searches candidate timetables and checks crossing times. Traffic priority alternates by intersection. A valid schedule needs one clean solution and at least one later conflict involving a previously delayed driver.
- test.js independently enumerates every allowed move using the simulator. It checks uniqueness of schedules, solutions, chain reactions and driver distribution. Generation continues beyond the audited range.
- town.js draws the neighbourhood from reusable pixel sprites on a cached canvas. The road grid is fixed. Buildings, trees, parks, driving directions and schedules vary by seed.
- game.js handles replay, the interactive log, comparison, audio and local progress.

The live build uses the four static runtime files. Deploy those files again after changes to main.