# Unshite My Site: Double Duty

2026-12-25, local production build, checked at 1440x900 and 390x844 on four screens: home, play, reveal, results.

## AI slop score
**100 on every screen, first run and last run ("Looks designed"). No findings, no notes.**

The probe flags home (48 words) and play (31 words) as having too little text for the score to mean much. It is built for business sites, so read those two as "nothing found", not as proof. Reveal and results had enough text to be scored properly.

## Broken details
Fixed after the first probe run, from an independent hands-on test:
- Phone keyboard open: first category shrank to 9px and found words were cut off.
- Phone on its side: "Next pair" was off screen, the play button wrapped, the box could leave the screen.
- Desktop home was 1px too tall and always showed a scrollbar.
- Small phones: the title ran into the text under it.
- Desktop play: categories were too small for their columns.

## Open, left on purpose
- `first-screen-weight`: 89 KB of JavaScript. This is a game, and that code is the game.
- `hero-headline-weak` on results: false alarm. It measures the word "points", not the large score inside the same heading.
- `headline-orphan` on the desktop reveal: "13 got / away" is meant to be two lines.
- `cut-by-fold` on phone results: the list of pairs carries on below the first screen.

## Before/after evidence
No before/after widgets on this site.

## Checked and fine
- Home, play, reveal, results: no sideways scroll, no clipped or overlapping text reported, no broken images or links.
