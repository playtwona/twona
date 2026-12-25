# Double Duty (working name)

A daily word game: you see two categories and name anything that fits both. See [PLAN.md](PLAN.md) for the full plan and [docs/PROMPTS.md](docs/PROMPTS.md) for the prompts (spoilers).

Status: game logic only. There is no screen to play on yet.

## Run the tests
Needs Node 22 or 24.

    npm install
    npm test
    npm run typecheck

## Where things are
- `content/prompts.json`: the prompts and answers
- `content/schedule.json`: which prompts make up each day, and the practice set
- `src/game/`: the rules, with no React or browser code. Tunable numbers are in `config.ts`.

## Add a puzzle
1. Add prompts to `content/prompts.json`. Mark fair but obscure answers with `"extra": true`.
2. Add a list of five ids to `daily` in `content/schedule.json`, easiest first.
3. Run `npm test`, which checks the content rules.
4. Run `python3 scripts/review-sheet.py` to refresh the readable list.
