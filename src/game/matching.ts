import realWords from '../../content/real-words.json'
import { misspelling } from './spelling'
import type { Answer } from './types'

export type GuessResult =
  | { kind: 'hit'; answer: Answer }
  | { kind: 'repeat'; answer: Answer }
  | { kind: 'miss' }
  | { kind: 'empty' }

/**
 * Real words that look or sound like an answer. They mean what they say, so they
 * are never read as a misspelling: "butter" is not "batter".
 */
export const NOT_TYPOS: ReadonlySet<string> = new Set(realWords)

/** Lowercase letters and digits only: no accents, punctuation, spaces or leading "the". */
export function normalize(text: string): string {
  const plain = text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .trim()
    .replace(/^the\s+(?=\S)/, '')
  return plain.replace(/[^a-z0-9]/g, '')
}

/** A key plus the singulars it could be a simple plural of. */
export function pluralForms(key: string): Set<string> {
  const forms = new Set([key])
  if (key.length < 4 || !key.endsWith('s') || key.endsWith('ss')) return forms
  forms.add(key.slice(0, -1))
  if (/(s|x|z|ch|sh|o)es$/.test(key)) forms.add(key.slice(0, -2))
  if (key.length > 4 && key.endsWith('ies')) forms.add(`${key.slice(0, -3)}y`)
  return forms
}

export function answerKeys(answer: Answer): string[] {
  return [answer.text, ...answer.aliases].map(normalize)
}

function findAnswer(answers: Answer[], guess: string): Answer | null {
  const exact = answers.find((answer) => answerKeys(answer).includes(guess))
  if (exact) return exact

  const guessForms = pluralForms(guess)
  const plurals = answers.filter((answer) =>
    answerKeys(answer).some((key) => [...pluralForms(key)].some((form) => guessForms.has(form))),
  )
  if (plurals.length > 0) return plurals.length === 1 ? plurals[0]! : null

  if ([...guessForms].some((form) => NOT_TYPOS.has(form))) return null

  let best: { answer: Answer; distance: number } | null = null
  let tied = false
  for (const answer of answers) {
    const distances = answerKeys(answer)
      .map((key) => misspelling(guess, key))
      .filter((distance) => distance !== null)
    if (distances.length === 0) continue
    const distance = Math.min(...distances)
    if (!best || distance < best.distance) {
      best = { answer, distance }
      tied = false
    } else if (distance === best.distance) {
      tied = true
    }
  }
  return best && !tied ? best.answer : null
}

/** Whether a guess was counted despite its spelling. Plurals and other names for the answer are fine as they are. */
export function wasRespelled(answer: Answer, text: string): boolean {
  const forms = pluralForms(normalize(text))
  return !answerKeys(answer).some((key) => [...pluralForms(key)].some((form) => forms.has(form)))
}

/** Judge a guess. `found` holds the text of answers already scored. */
export function checkGuess(answers: Answer[], found: readonly string[], text: string): GuessResult {
  const guess = normalize(text)
  if (!guess) return { kind: 'empty' }
  const answer = findAnswer(answers, guess)
  if (!answer) return { kind: 'miss' }
  return { kind: found.includes(answer.text) ? 'repeat' : 'hit', answer }
}
