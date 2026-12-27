/** Ties a run to a calendar day: resuming, one attempt per day, and streaks. */
import { getPrompt } from './content'
import { puzzleFor } from './puzzles'
import { isOver, newRun, tick, type Run } from './run'
import { promptScore } from './scoring'
import type { SaveData } from './storage'
import { recordFinish } from './streaks'
import type { Day } from './types'

export const hasPlayed = (save: SaveData, day: Day) => save.scores[day] !== undefined

/**
 * Open a day's game: resume it if it was started, otherwise begin it. A saved
 * game from another day is scored if every prompt was played, else dropped.
 * If there is nothing to play, `daily` is left alone, so check `daily.day`.
 */
export function openDaily(save: SaveData, day: Day, now: number): SaveData {
  const settled = save.daily ? updateDaily(save, tick(save.daily.run, now)) : save
  if (settled.daily?.day === day) return settled
  const puzzle = puzzleFor(day)
  if (!puzzle || hasPlayed(settled, day)) return settled
  return { ...settled, daily: { day, run: newRun(puzzle.promptIds) } }
}

export function runScore(run: Run): number {
  return run.promptIds.reduce((sum, id, i) => sum + promptScore(getPrompt(id), run.found[i]!), 0)
}

/** Store progress. A run is scored once, when its last prompt ends, for the day it was started. */
export function updateDaily(save: SaveData, run: Run): SaveData {
  if (!save.daily) return save
  const { day } = save.daily
  const next = { ...save, daily: { day, run } }
  if (!isOver(run) || hasPlayed(save, day)) return next
  return {
    ...next,
    scores: { ...save.scores, [day]: runScore(run) },
    streak: recordFinish(save.streak, day),
  }
}
