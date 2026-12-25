/** Ties a run to a calendar day: resuming, one attempt per day, and streaks. */
import { getPrompt } from './content'
import { puzzleFor } from './puzzles'
import { newRun, tick, type Run } from './run'
import { promptScore } from './scoring'
import type { SaveData } from './storage'
import { recordFinish } from './streaks'
import type { Day } from './types'

export const hasPlayed = (save: SaveData, day: Day) => Object.hasOwn(save.scores, day)

/**
 * Open a day's game: resume it if it was started, otherwise begin it.
 * An unfinished game from another day is dropped. Null if there is no puzzle
 * to play, or that day was finished and its run is no longer saved.
 */
export function openDaily(save: SaveData, day: Day, now: number): SaveData | null {
  if (save.daily?.day === day) {
    return { ...save, daily: { day, run: tick(save.daily.run, now) } }
  }
  const puzzle = puzzleFor(day)
  if (!puzzle || hasPlayed(save, day)) return null
  return { ...save, daily: { day, run: newRun(puzzle.promptIds) } }
}

export function runScore(run: Run): number {
  return run.promptIds.reduce((sum, id, i) => sum + promptScore(getPrompt(id), run.found[i]!), 0)
}

/** Store progress. A finished run is scored and counted once, for the day it was started. */
export function updateDaily(save: SaveData, run: Run): SaveData {
  if (!save.daily) return save
  const { day } = save.daily
  const next = { ...save, daily: { day, run } }
  if (run.phase !== 'finished' || hasPlayed(save, day)) return next
  return {
    ...next,
    scores: { ...save.scores, [day]: runScore(run) },
    streak: recordFinish(save.streak, day),
  }
}
