import { FIRST_DAY } from './config'
import { schedule } from './content'
import { daysBetween } from './days'
import type { Day } from './types'

export interface Puzzle {
  number: number
  promptIds: string[]
}

/** The puzzle for a day, or null before the first one. The schedule repeats when it runs out. */
export function puzzleFor(day: Day): Puzzle | null {
  const index = daysBetween(FIRST_DAY, day)
  if (!(index >= 0)) return null
  return { number: index + 1, promptIds: schedule.daily[index % schedule.daily.length]! }
}
