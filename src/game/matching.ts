import { NOT_TYPOS, TYPO_RULES } from './config'
import type { Answer } from './types'

export type GuessResult =
  | { kind: 'hit'; answer: Answer }
  | { kind: 'repeat'; answer: Answer }
  | { kind: 'miss' }
  | { kind: 'empty' }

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

/** Edits between two words, counting a swap of neighbouring letters as one. */
export function editDistance(a: string, b: string): number {
  const rows = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 0; j <= b.length; j++) rows[0]![j] = j
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      let best = Math.min(rows[i - 1]![j]! + 1, rows[i]![j - 1]! + 1, rows[i - 1]![j - 1]! + cost)
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        best = Math.min(best, rows[i - 2]![j - 2]! + 1)
      }
      rows[i]![j] = best
    }
  }
  return rows[a.length]![b.length]!
}

function typosAllowed(key: string): number {
  return TYPO_RULES.find((rule) => key.length >= rule.minLength)?.maxTypos ?? 0
}

function findAnswer(answers: Answer[], guess: string): Answer | null {
  const exact = answers.find((answer) => answerKeys(answer).includes(guess))
  if (exact) return exact

  const guessForms = pluralForms(guess)
  const plurals = answers.filter((answer) =>
    answerKeys(answer).some((key) => [...pluralForms(key)].some((form) => guessForms.has(form))),
  )
  if (plurals.length > 0) return plurals.length === 1 ? plurals[0]! : null

  if ([...guessForms].some((form) => (NOT_TYPOS as readonly string[]).includes(form))) return null

  let best: { answer: Answer; distance: number } | null = null
  let tied = false
  for (const answer of answers) {
    // People rarely mistype the first letter, and requiring it keeps
    // different words apart, such as Corona and Verona.
    const distances = answerKeys(answer)
      .filter((key) => key[0] === guess[0])
      .map((key) => ({ distance: editDistance(guess, key), allowed: typosAllowed(key) }))
      .filter(({ distance, allowed }) => distance <= allowed)
      .map(({ distance }) => distance)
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

/** Judge a guess. `found` holds the text of answers already scored. */
export function checkGuess(answers: Answer[], found: readonly string[], text: string): GuessResult {
  const guess = normalize(text)
  if (!guess) return { kind: 'empty' }
  const answer = findAnswer(answers, guess)
  if (!answer) return { kind: 'miss' }
  return { kind: found.includes(answer.text) ? 'repeat' : 'hit', answer }
}
