import type { Answer, Prompt } from './types'

const total = (answers: Answer[]) => answers.reduce((sum, answer) => sum + answer.points, 0)

export function promptScore(prompt: Prompt, found: readonly string[]): number {
  return total(prompt.answers.filter((answer) => found.includes(answer.text)))
}

/** Points on the main list. Extras can push a score past this. */
export function listedPoints(prompt: Prompt): number {
  return total(prompt.answers.filter((answer) => !answer.extra))
}

/** What to show after a prompt: main answers first, obscure extras kept apart. */
export function missedAnswers(prompt: Prompt, found: readonly string[]) {
  const missed = prompt.answers.filter((answer) => !found.includes(answer.text))
  return {
    main: missed.filter((answer) => !answer.extra),
    extras: missed.filter((answer) => answer.extra),
  }
}
