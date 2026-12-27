# Build "Double Duty" (working name): a solo daily word game

Work in `~/Projects/double-duty`. Do phase 0, then phase 1, then STOP for the user's review of the prompts before building anything else.

## Changes since this plan was written
2026-12-26, which replace what the sections below say:
- The game is called **Twona** and has a sea theme.
- Niche answers replace many answers. Each round allows three right answers and only the deepest scores: Shallows 10, Reef 25, Open sea 50, The deep 75, Twona 100.
- A small backend now compares a day's score with everyone else's. See "The score server" in the README.
- Later: move hosting to our own domain with a pipeline that tests and publishes on every merge, then make the repo private. GitHub Pages needs it public until then.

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

## Hosting and security (added at the user's request, 2026-12-25)
Research and recommendations only. Nothing here gets built, signed up for or deployed without the user's OK. Prices were read from web search on 2026-12-25; recheck before committing.

Direction from the user: this is a small project, so use managed, secure services for sign-in and payments and build neither ourselves. Which services is still open.

Update, 2026-12-25: the goal is to go paid eventually, and the user does not want to run any of the payment side. That makes a merchant of record (point 3 below) the default choice.

### Prototype: a static site with no accounts
- Recommended host: Cloudflare (Pages, or Workers static assets). Static requests are free and unlimited on the free plan, and server code can be added later on the same platform (100,000 requests a day free, then a $5/month plan).
- Avoid Vercel's free plan if this might make money: it is limited to non-commercial personal use.
- With no server, database or logins, there is very little to attack. What remains is someone taking over the hosting, domain or GitHub account, or a bad npm package.
- Do from the first deploy: two-factor sign-in on GitHub, the host and the domain registrar; domain lock; HTTPS only; a strict Content-Security-Policy and the usual security headers; few dependencies, a committed lockfile and automated dependency alerts; no secrets in the repo or in front-end code.
- Never render player-typed text as HTML.

### If it goes ad-supported
Ads run other companies' scripts on our page. That weakens the Content-Security-Policy and brings cookie-consent duties. Keep ads on the results page only, and never on a page that handles sign-in or payment.

### If it goes paid
This turns a static site into a real service, so treat it as its own project phase.

1. **Do not store passwords.** Use a hosted sign-in service with email links, Google/Apple sign-in or passkeys. Supabase Auth and Clerk are both reported to have free tiers around 50,000 monthly users.
2. **Never touch card numbers.** Send players to a payment page hosted by the provider (a redirect, not a form embedded in ours). This keeps us in the lightest card-security category.
3. **Prefer a "merchant of record"** such as Paddle, Lemon Squeezy or Stripe Managed Payments. They are the legal seller and handle sales tax and VAT. Reported cost is about 5% + $0.50 per sale. On a $3 purchase that is about 22%, so favour a yearly price or a larger one-time unlock over a small monthly one.
4. **The server decides who has paid.** Grant access only from the provider's signed webhook, verify the signature, and handle repeats, refunds and cancellations. Never trust a "paid" flag in the browser.
5. **Move answers off the page for paid content.** Send only the prompt, check guesses on the server, and return missed answers after the prompt ends. The timer must also be enforced there. The free daily can stay static.
6. **Lock down data.** Store only a user id, email, purchase status and scores. Per-user access rules on every table, tested by trying to read another user's data. Rate limits on sign-in and guess checking. Keys in the host's secret store, separate for test and live.
7. **Be ready for problems.** Backups, error alerts, spending caps, a privacy policy, account deletion, and a security review before launch.

### What this changes now
Almost nothing, which is the point. Keep the game logic free of React and browser calls (already in the plan) so the same matching code can run on a server later. Keep loading prompts behind one small module, so its source can change from a bundled file to an API.

### Decide later
One-time unlock or subscription; whether streaks should sync between devices (that alone would require accounts).
