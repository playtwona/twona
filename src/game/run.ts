/** One play-through of a list of prompts. Pure: every function returns a new run. */
import { CASTS_PER_PROMPT, LAST_WORD_GRACE_MS, MAX_GUESS_LENGTH, MAX_REJECTED, PROMPT_SECONDS } from './config'
import { checkGuess, normalize, type GuessResult } from './matching'
import type { Prompt } from './types'

/** Covers the lead-in, when a deadline is fairly a little over a full prompt away. */
const CLOCK_SLACK_MS = 2000

export interface Run {
  promptIds: string[]
  index: number
  phase: 'ready' | 'playing' | 'reveal' | 'finished'
  /** Epoch milliseconds when the current prompt ends. Null unless playing. */
  deadline: number | null
  /** Answers found so far, one list per prompt. */
  found: string[][]
  /** Guesses that matched nothing, one list per prompt, so the player can dispute them. */
  rejected: string[][]
}

export function newRun(promptIds: string[]): Run {
  return { promptIds, index: 0, phase: 'ready', deadline: null, found: promptIds.map(() => []), rejected: promptIds.map(() => []) }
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
  if (run.phase !== 'playing') return run
  if (msLeft(run, now) === 0) return endPrompt(run)
  // The device clock went back. Start a full prompt's countdown from here instead of stalling.
  const latest = now + PROMPT_SECONDS * 1000
  return run.deadline! > latest + CLOCK_SLACK_MS ? { ...run, deadline: latest } : run
}

/**
 * Time is up, or the player pressed "I'm done". A right answer still in the
 * box is scored first, unless the page only woke up long after the deadline.
 */
export function finishPrompt(run: Run, prompt: Prompt, text: string, now: number): Run {
  if (run.phase !== 'playing') return run
  if (now - run.deadline! > LAST_WORD_GRACE_MS) return endPrompt(run)
  const last = guess(run, prompt, text, Math.min(now, run.deadline! - 1))
  return endPrompt(last.result?.kind === 'hit' ? last.run : run)
}

/** Every prompt has been played, even if the last reveal is still on screen. */
export function isOver(run: Run): boolean {
  return run.phase === 'finished' || (run.phase === 'reveal' && run.index === run.promptIds.length - 1)
}

export function endPrompt(run: Run): Run {
  return run.phase === 'playing' ? { ...run, phase: 'reveal', deadline: null } : run
}

export function nextPrompt(run: Run): Run {
  if (run.phase !== 'reveal') return run
  if (run.index + 1 >= run.promptIds.length) return { ...run, phase: 'finished' }
  return { ...run, index: run.index + 1, phase: 'ready' }
}

/** Judge a guess for the current prompt. The last cast ends it. A null result means guessing is closed. */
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
  if (result.kind === 'miss') return { run: reject(current, text), result }
  if (result.kind !== 'hit') return { run: current, result }
  const found = current.found.map((list, i) => (i === current.index ? [...list, result.answer.text] : list))
  const next = { ...current, found }
  return { run: found[current.index]!.length >= CASTS_PER_PROMPT ? endPrompt(next) : next, result }
}

function reject(run: Run, text: string): Run {
  const list = run.rejected[run.index]!
  const word = text.trim().slice(0, MAX_GUESS_LENGTH)
  if (list.length >= MAX_REJECTED || list.some((old) => normalize(old) === normalize(word))) return run
  return { ...run, rejected: run.rejected.map((old, i) => (i === run.index ? [...list, word] : old)) }
}
