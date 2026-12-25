# Build "Double Duty" (working name): a solo daily word game

Work in `~/Projects/double-duty`. Do phase 0, then phase 1, then STOP for the user's review of the prompts before building anything else.

## Background
The user wants a daily browser game that could later be monetized (ads or a paid unlimited mode). What they like is that everyone knows something about the topic. They chose to start without multiplayer. Originality is not required. "Double Duty" was picked because it works solo, needs no other players or crowd data, and has short answer lists that can be checked by hand. React + Vite, local-midnight rollover and no wrong-guess penalty are suggested defaults the user can change.

## Goal
Build a playable browser prototype that tells us whether this game is fun. Players see two categories and name anything that fits both. Example: "an animal AND a car" -> Jaguar, Mustang, Beetle, Ram, Impala, Viper.

The appeal is that everyone knows some answers, then groans at the ones they missed. Protect that feeling when making tradeoffs.

## Scope
In: daily puzzle, practice mode, results, streaks, sharing.
Out for now: multiplayer, accounts, backend, ads, payments, native app.

## Rules
- Five prompts a day, the same for everyone, 30 seconds each.
- Type as many answers as you can. An "I'm done" button ends a prompt early.
- Obvious answers score 1, sneaky ones score 3. Keep the values in one config file.
- Wrong guesses cost nothing. Repeats get a gentle "already got it".
- After each prompt, reveal every missed answer, with the sneaky ones highlighted.
- At the end, show total score, streak, countdown to the next puzzle and Share.
- Shared text has the puzzle number, score and an emoji row. Never any answers.
- One attempt per day. Practice mode uses separate prompts and never affects streaks.

## Tech
- Its own git repo in `~/Projects/double-duty`.
- Vite, React and TypeScript, built as a static site. Vitest for logic, Playwright for the main flows.
- Keep game logic in plain TypeScript modules with no React imports: puzzle selection, answer matching, scoring, streaks, share text.
- Save progress and streaks in localStorage, with a version number.
- Answers will be readable in the page source. That is fine for a prototype.

## Details that are easy to get wrong
- Day changes: choose the puzzle by the player's local calendar date. Store days as YYYY-MM-DD and count between them in UTC, so time zones and daylight saving can't skip a puzzle or break a streak.
- Timer: store a deadline timestamp instead of counting ticks. Refreshing or switching tabs must not add time or restart a prompt.
- Matching: ignore case, accents, punctuation, spacing, a leading "the" and simple plurals. Support aliases per answer. Allow small typos on longer words only, and never when the guess is equally close to two answers.
- Mobile: keep the input focused between guesses and visible above the keyboard. Use text of at least 16px in the input so iOS doesn't zoom.
- Accessibility: full keyboard play, screen reader announcements for hits and misses, reduced-motion support. Never put unrevealed answers in the DOM.

## Puzzle content (the biggest risk)
Store prompts as data and validate them in tests. Each prompt has an id, category A, category B and answers. Each answer has display text, aliases, points (1 or 3) and a short note on why it fits both categories.

A good prompt:
- Uses two categories nearly everyone understands.
- Has 4 to 15 answers, with at least 2 that most people would get.
- Has at least 1 sneaky answer that feels obvious once revealed.
- Has answers that truly fit both sides under the same name.
- Is bounded enough that we can list nearly every fair answer.

Starting points (check and extend these):
- Flower + girl's name: Rose, Lily, Daisy, Violet, Iris, Poppy
- Candy or gum + something in space: Mars, Milky Way, Starburst, Orbit, Eclipse
- Animal + car: see above

Check every answer, looking up any you aren't sure of. Mix topics and difficulty within each day, and open each day with the easiest prompt.

## Look and feel
Playful and distinctive, not a Wordle copy or a generic template. The central image is two category cards overlapping, with correct answers landing in the overlap. Design for phones first. Make hits satisfying and the missed-answer reveal the best moment on screen.

## Phases (one branch and PR per phase, merged and tagged before the next)
Until the user approves a GitHub repo, use local branches and tags.
0. Quick check: search for existing games with this mechanic and for conflicts with the name. Report back. An existing game is not a reason to stop.
1. Content test: draft 50 prompts and show them to the user BEFORE building the UI. If 50 good ones are hard to find, say so plainly, since that may end the project.
2. Game logic with unit tests, plus content validation.
3. Playable daily: prompts, timer, reveal, results, saved progress.
4. Streaks, share text, practice mode, and a "this should count" button that saves disputed answers locally with a way to copy them out.
5. Polish on phone and desktop, checked with real screenshots.

## Done means
- 7 full daily puzzles (35 prompts) plus 15 practice prompts, all reviewed by the user.
- Unit and end-to-end tests pass, including a refresh mid-prompt, a day rollover, a daylight saving change and a missed day resetting the streak.
- A debug-only option to load any date and clear saved data.
- A README covering how to run it and how to add puzzles.

## Ask the user before
Creating a GitHub repo, deploying, buying a domain or adding any paid service.

## Later, only if people come back daily (do not build now)
An ad on the results page, a paid archive and unlimited mode, themed packs, and player statistics such as "only 4% got this".
