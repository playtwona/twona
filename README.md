# Twona

A daily word game: you see two categories and name something that fits both. The fewer people who would think of it, the deeper it is and the more it scores. See [PLAN.md](PLAN.md) for the full plan and [docs/PROMPTS.md](docs/PROMPTS.md) for the prompts (spoilers).

## Run it
Needs Node 22 or 24.

    npm install
    npm run dev

To see how scores compare, also run the score server in a second terminal. It keeps its own database on your computer:

    npm run dev:scores

## Scoring
Every answer in `content/prompts.json` has a `depth` from 1 to 5: Shallows 10, Reef 25, Open sea 50, The deep 75, Twona 100. A round allows three right answers and only the deepest one scores, so a perfect day is 500. The names, points and number of casts are in `src/game/config.ts`.

The depths are estimates of how many people would think of each answer. Correct them as real results come in: the score server counts how many players scored with each one.

## The score server
`worker/` is a small Cloudflare Worker with a D1 database. The game sends a finished day's answers, the server scores them with the same code the game uses, and it replies with how everyone did. It stores a random id per device, the day, the score and the scoring answers. No names, emails or IP addresses. The first result from a device each day is the one that counts.

It isn't deployed yet, so the live site leaves the comparison out. To turn it on:
1. `npx wrangler login`, then `npx wrangler d1 create twona-scores`, and put the id it prints in `wrangler.jsonc`.
2. `npx wrangler d1 migrations apply twona-scores --remote`, then `npx wrangler deploy`.
3. Put the address it prints in a file called `.env.production`, as `VITE_SCORES_URL=https://...`, then build and publish the site.

## Publish it
GitHub Pages serves the root folder of the `main` branch at https://playtwona.github.io/twona/. After any change to the game or its prompts:

    npm run build
    git add -A
    git commit
    git push

`npm run build` makes the site in `dist/` and copies it to the root: `index.html`, `assets/` and a few small files. Those are generated, so edit `src/index.html` and `public/` instead. Pages usually updates within a minute or two.

`public/_headers` holds stricter security headers for hosts that support them, such as Cloudflare. GitHub Pages ignores it, so the build also puts most of those rules in the page.

In development there is a Debug button in the bottom corner. It loads any date and clears saved data, and it is not in the built site.

## Run the tests
    npm test
    npm run test:e2e

The end-to-end tests drive the installed Microsoft Edge. Use `BROWSER_CHANNEL=chrome` for Chrome.

## Where things are
- `content/prompts.json`: the prompts and answers
- `content/schedule.json`: which prompts make up each day, and the practice set
- `content/real-words.json`: words that must never be read as a misspelling, because they mean something else. Add one here if it wrongly counts as an answer.
- `src/game/`: the rules, with no React or browser code. Tunable numbers are in `config.ts`.
- `worker/`: the score server
- `src/ui/`: the screens. `inks.ts` holds the pairs of colours. The colour where two waters meet is always the two multiplied, and a test checks that text stays readable on all of them.

## Add a puzzle
1. Add prompts to `content/prompts.json`, with a `depth` for every answer. Each prompt needs at least one 1 and one 5.
2. In `content/schedule.json`, add five ids to `dated` under a future day, easiest first: `"2027-01-10": ["..."]`. Leave the length of `rotation` alone, because changing it changes the puzzle on every later day.
3. Run `npm test`, which checks the content rules, then `npm run build`.
4. Run `python3 scripts/review-sheet.py` to refresh the readable list.
