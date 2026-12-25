# Double Duty (working name)

A daily word game: you see two categories and name anything that fits both. See [PLAN.md](PLAN.md) for the full plan and [docs/PROMPTS.md](docs/PROMPTS.md) for the prompts (spoilers).

## Run it
Needs Node 22 or 24.

    npm install
    npm run dev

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
- `src/game/`: the rules, with no React or browser code. Tunable numbers are in `config.ts`.
- `src/ui/`: the screens. `inks.ts` holds the five pairs of colours. The colour where two plates overlap is always the two inks multiplied, and a test checks that text stays readable on all of them.

## Add a puzzle
1. Add prompts to `content/prompts.json`. Mark fair but obscure answers with `"extra": true`.
2. In `content/schedule.json`, add five ids to `dated` under a future day, easiest first: `"2027-01-10": ["..."]`. Leave the length of `rotation` alone, because changing it changes the puzzle on every later day.
3. Run `npm test`, which checks the content rules, then `npm run build`.
4. Run `python3 scripts/review-sheet.py` to refresh the readable list.
