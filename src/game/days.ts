import type { Day } from './types'

const MS_PER_DAY = 86_400_000

/** The player's calendar day. */
export function localDay(now: Date): Day {
  const pad = (n: number, width: number) => String(n).padStart(width, '0')
  return `${pad(now.getFullYear(), 4)}-${pad(now.getMonth() + 1, 2)}-${pad(now.getDate(), 2)}`
}

/** Whole days from one day to another. Counted in UTC, where every day is 24 hours. */
export function daysBetween(from: Day, to: Day): number {
  return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / MS_PER_DAY)
}

/** Milliseconds until the player's next local midnight, when the next puzzle opens. */
export function msUntilNextDay(now: Date): number {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime()
}
