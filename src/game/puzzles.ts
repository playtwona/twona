import { FIRST_DAY } from './config'
import { schedule } from './content'
import { daysBetween } from './days'
import type { Day } from './types'

export interface Puzzle {
  number: number
  promptIds: string[]
}

/** The puzzle for a day, or null before the first one. */
export function puzzleFor(day: Day): Puzzle | null {
  const index = daysBetween(FIRST_DAY, day)
  if (!(index >= 0)) return null
  const promptIds = schedule.dated[day] ?? schedule.rotation[index % schedule.rotation.length]!
  return { number: index + 1, promptIds }
}
