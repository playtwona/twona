/** How a day's result compares with everyone else's. Shared by the game and the score server. */
import { CASTS_PER_PROMPT, PROMPTS_PER_DAY } from './config'
import type { Day } from './types'

export interface Result {
  day: Day
  /** A random id made on this device. It says nothing about who the player is. */
  player: string
  /** Answers found, one list per prompt. The server works out the score itself. */
  found: string[][]
}

export interface Standing {
  score: number
  /** Everyone who finished this day, including this player. */
  players: number
  /** How many of them each score had. */
  scores: { score: number; players: number }[]
  /** For each prompt, how many players scored with the same answer. 0 if nothing was caught. */
  sameCatch: number[]
}

const PLAYER_ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/

export function isResult(value: unknown): value is Result {
  if (typeof value !== 'object' || value === null) return false
  const { day, player, found } = value as Record<string, unknown>
  return (
    typeof day === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(day) &&
    typeof player === 'string' &&
    PLAYER_ID.test(player) &&
    Array.isArray(found) &&
    found.length === PROMPTS_PER_DAY &&
    found.every(
      (list) =>
        Array.isArray(list) && list.length <= CASTS_PER_PROMPT && list.every((text) => typeof text === 'string'),
    )
  )
}

/** Share of the other players this score beats, 0 to 100. Null when there is nobody else yet. */
export function percentBeaten({ score, players, scores }: Standing): number | null {
  if (players < 2) return null
  const below = scores.filter((s) => s.score < score).reduce((sum, s) => sum + s.players, 0)
  return Math.floor((100 * below) / (players - 1))
}

export const averageScore = ({ players, scores }: Standing): number =>
  Math.round(scores.reduce((sum, s) => sum + s.score * s.players, 0) / Math.max(1, players))

/** How common a prompt's scoring answer was, in words. Null when there is nobody to compare with. */
export function sameCatch({ players, sameCatch }: Standing, prompt: number): string | null {
  const others = Math.max(0, sameCatch[prompt]! - 1)
  if (players < 2) return null
  if (others === 0) return 'Only you, so far'
  return `${Math.max(1, Math.round((100 * others) / (players - 1)))}% of others caught this`
}
