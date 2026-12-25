# Double Duty (working name)

A daily word game: you see two categories and name anything that fits both. See [PLAN.md](PLAN.md) for the full plan and [docs/PROMPTS.md](docs/PROMPTS.md) for the prompts (spoilers).

## Run it
Needs Node 22 or 24.

    npm install
    npm run dev

`npm run build` writes the finished static site to `dist/`, and `npm run preview` serves it. `public/_headers` holds the security headers in the format Cloudflare uses.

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
2. Add a list of five ids to `daily` in `content/schedule.json`, easiest first.
3. Run `npm test`, which checks the content rules.
4. Run `python3 scripts/review-sheet.py` to refresh the readable list.
