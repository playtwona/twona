/** One play-through of a list of prompts. Pure: every function returns a new run. */
import { PROMPT_SECONDS } from './config'
import { checkGuess, type GuessResult } from './matching'
import type { Prompt } from './types'

export interface Run {
  promptIds: string[]
  index: number
  phase: 'ready' | 'playing' | 'reveal' | 'finished'
  /** Epoch milliseconds when the current prompt ends. Null unless playing. */
  deadline: number | null
  /** Answers found so far, one list per prompt. */
  found: string[][]
}

export function newRun(promptIds: string[]): Run {
  return { promptIds, index: 0, phase: 'ready', deadline: null, found: promptIds.map(() => []) }
}

export function startPrompt(run: Run, now: number): Run {
  if (run.phase !== 'ready') return run
  return { ...run, phase: 'playing', deadline: now + PROMPT_SECONDS * 1000 }
}

/** Time left, never more than a full prompt even if the device clock moves back. */
export function msLeft(run: Run, now: number): number {
  if (run.deadline === null) return 0
  return Math.min(PROMPT_SECONDS * 1000, Math.max(0, run.deadline - now))
}

/** Move to the reveal if time is up. Call on a timer, on refresh and on returning to the tab. */
export function tick(run: Run, now: number): Run {
  return run.phase === 'playing' && msLeft(run, now) === 0 ? endPrompt(run) : run
}

/** Time is up, or the player pressed "I'm done". */
export function endPrompt(run: Run): Run {
  return run.phase === 'playing' ? { ...run, phase: 'reveal', deadline: null } : run
}

export function nextPrompt(run: Run): Run {
  if (run.phase !== 'reveal') return run
  if (run.index + 1 >= run.promptIds.length) return { ...run, phase: 'finished' }
  return { ...run, index: run.index + 1, phase: 'ready' }
}

/** Judge a guess for the current prompt. A null result means guessing is closed. */
export function guess(
  run: Run,
  prompt: Prompt,
  text: string,
  now: number,
): { run: Run; result: GuessResult | null } {
  const current = tick(run, now)
  if (current.phase !== 'playing') return { run: current, result: null }
  const already = current.found[current.index]!
  const result = checkGuess(prompt.answers, already, text)
  if (result.kind !== 'hit') return { run: current, result }
  const found = current.found.with(current.index, [...already, result.answer.text])
  return { run: { ...current, found }, result }
}
