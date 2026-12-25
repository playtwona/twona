/** Every number worth tuning lives here. */
export const POINTS = { obvious: 1, sneaky: 3 } as const
export const PROMPT_SECONDS = 30
export const PROMPTS_PER_DAY = 5

/** The day of puzzle #1. */
export const FIRST_DAY = '2026-12-25'

/** Typos allowed, by length of the answer with spaces and punctuation removed. */
export const TYPO_RULES = [
  { minLength: 10, maxTypos: 2 },
  { minLength: 6, maxTypos: 1 },
] as const

/** Share-row emoji, by share of a prompt's listed points. First match wins. */
export const EMOJI_LEVELS = [
  { atLeast: 0.4, emoji: '🟢' },
  { atLeast: 0.2, emoji: '🟡' },
  { atLeast: 0.0001, emoji: '🟠' },
  { atLeast: 0, emoji: '⚪' },
] as const
