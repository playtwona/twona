import { NO_CATCH_EMOJI, TOP_POINTS } from './config'
import { bestCatch, promptScore, zoneOf } from './scoring'
import type { Prompt } from './types'

/** Text to share. Contains the puzzle number, score and emoji, and never an answer or category. */
export function shareText(puzzleNumber: number, prompts: Prompt[], found: readonly string[][]): string {
  const row = prompts.map((prompt, i) => {
    const best = bestCatch(prompt, found[i] ?? [])
    return best ? zoneOf(best).emoji : NO_CATCH_EMOJI
  })
  const score = prompts.reduce((sum, prompt, i) => sum + promptScore(prompt, found[i] ?? []), 0)
  return `Twona #${puzzleNumber}\n${score}/${prompts.length * TOP_POINTS}\n${row.join('')}`
}
