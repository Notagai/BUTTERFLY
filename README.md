# BUTTERFLY

[Play on GitHub Pages](https://notagai.github.io/BUTTERFLY/)

Match one word to all three clues. Every accepted word scores points, adds one clue and resets the 30-second clock. Keep finding new words through seven clues. You can score up to five words. A timeout sends your current score to the same standings as a full run.

## Scoring

Each letter is worth 2 to 11 points. The entry button previews the typed spelling’s value. The service uses the listed form of a word for scoring, so adding a plural ending cannot earn extra points or reuse an answer. Each day’s leaderboard ranks by total points alone. Ties share a rank.

Each puzzle uses curated word lists. A valid English word can be missing. There is no wrong-guess penalty beyond elapsed time.

## Daily attempts

A random browser token allows one run per browser profile per Toronto day. Refreshing or closing the page does not reset the clock. Clearing site data or changing devices can create a separate identity. There are no player accounts. The service publishes verified usernames or generated guest aliases and points only.

## Deployment

The static game is served from the root of the gh-pages branch. The version on main matches the deployed frontend. The separate scoring API stores the current day’s results in a private Vercel Blob. The first request after midnight Toronto time replaces the previous board. The account module supports optional Supabase username and password sign-in with a seven-day private score window. The registration function assigns internal non-deliverable email aliases. There is no email password reset. No API secrets or answer lists are required in the static client.

The initial state request does not start the clock. A player has to press Start daily flight. An active internet connection is required.

Run `node test.js` for client scoring and source checks.
