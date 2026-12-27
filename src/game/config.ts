/** Every number worth tuning lives here. */

/** How niche an answer is. Its `depth` in the prompts file, 1 to 5, picks one of these. */
export const ZONES = [
  { name: 'Shallows', points: 10, emoji: '🦐' },
  { name: 'Reef', points: 25, emoji: '🦀' },
  { name: 'Open sea', points: 50, emoji: '🐡' },
  { name: 'The deep', points: 75, emoji: '🦑' },
  { name: 'Twona', points: 100, emoji: '🐟' },
] as const
export const TOP_POINTS = 100
/** Shared for a prompt where nothing was caught. */
export const NO_CATCH_EMOJI = '🥾'

/** Right answers allowed per prompt. Only the deepest one scores. */
export const CASTS_PER_PROMPT = 3
export const PROMPT_SECONDS = 30
export const PROMPTS_PER_DAY = 5

/** The day of puzzle #1. */
export const FIRST_DAY = '2026-12-25'

/** Typos allowed, by length of the answer with spaces and punctuation removed. */
export const TYPO_RULES = [
  { minLength: 10, maxTypos: 2 },
  { minLength: 6, maxTypos: 1 },
] as const

/**
 * Real words one slip away from an answer. They mean what they say, so they are
 * never read as a typo: "butter" is not "batter". Singular, spelled normally.
 */
export const NOT_TYPOS = [
  'august', 'augusta', 'batter', 'battery', 'better', 'bitter', 'butter', 'cheery', 'cooker', 'dollar', 'heater',
  'marlin', 'martin', 'merlin', 'pierce', 'pierre', 'rocker', 'rocket', 'slide', 'slider', 'spider', 'trailer',
  'trainer', 'violent', 'whisk', 'whiskey', 'winner',
] as const

/** A right answer still in the box counts if the page notices this soon after time ran out. */
export const LAST_WORD_GRACE_MS = 2000

export const MAX_GUESS_LENGTH = 40
/** Rejected guesses remembered per prompt, for "this should count". */
export const MAX_REJECTED = 30
