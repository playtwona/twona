import { ZONES } from './config'
import type { Answer, Prompt } from './types'

export const zoneOf = (answer: Answer) => ZONES[answer.depth - 1]!

/** The deepest answer found, which is the only one that scores. The first of equals wins. */
export function bestCatch(prompt: Prompt, found: readonly string[]): Answer | null {
  let best: Answer | null = null
  for (const text of found) {
    const answer = prompt.answers.find((a) => a.text === text)
    if (answer && answer.depth > (best?.depth ?? 0)) best = answer
  }
  return best
}

export function promptScore(prompt: Prompt, found: readonly string[]): number {
  const best = bestCatch(prompt, found)
  return best ? zoneOf(best).points : 0
}

/** What got away, grouped by zone from the deepest up. Zones with nothing left are skipped. */
export function missedByZone(prompt: Prompt, found: readonly string[]) {
  return [...ZONES]
    .map((zone, i) => ({
      zone,
      answers: prompt.answers.filter((a) => a.depth === i + 1 && !found.includes(a.text)),
    }))
    .filter(({ answers }) => answers.length > 0)
    .reverse()
}
