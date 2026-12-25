import { daysBetween } from './days'
import type { Day } from './types'

export interface Streak {
  current: number
  best: number
  lastDay: Day | null
}

export const NO_STREAK: Streak = { current: 0, best: 0, lastDay: null }

/** Record a finished daily puzzle. */
export function recordFinish(streak: Streak, day: Day): Streak {
  const gap = streak.lastDay === null ? Infinity : daysBetween(streak.lastDay, day)
  // Same day again, or an earlier day after flying west: nothing to add.
  if (gap <= 0) return streak
  const current = gap === 1 ? streak.current + 1 : 1
  return { current, best: Math.max(streak.best, current), lastDay: day }
}

/** The streak to display: a missed day shows 0 even before the next game is played. */
export function currentStreak(streak: Streak, today: Day): number {
  if (streak.lastDay === null) return 0
  return daysBetween(streak.lastDay, today) > 1 ? 0 : streak.current
}
