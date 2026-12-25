import { EMOJI_LEVELS } from './config'
import { listedPoints, promptScore } from './scoring'
import type { Prompt } from './types'

/** Text to share. Contains the puzzle number, score and emoji, and never an answer or category. */
export function shareText(puzzleNumber: number, prompts: Prompt[], found: readonly string[][]): string {
  const scores = prompts.map((prompt, i) => promptScore(prompt, found[i] ?? []))
  const row = prompts.map((prompt, i) => {
    const share = scores[i]! / listedPoints(prompt)
    return EMOJI_LEVELS.find((level) => share >= level.atLeast)!.emoji
  })
  const score = scores.reduce((sum, n) => sum + n, 0)
  return `Double Duty #${puzzleNumber}\nScore: ${score}\n${row.join('')}`
}
