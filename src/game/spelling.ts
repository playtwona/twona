/** Decides whether a guess is a misspelling of an answer, by its letters and by how it sounds. */
import { TYPO_RULES } from './config'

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

/** Letters that sound alike, made the same. Order matters. Capitals stand for "sh" and "ch". */
const SOUNDS: [RegExp, string][] = [
  [/([^aeiou])e$/, '$1'],
  [/i?ey?$|y$/, 'i'],
  [/^kn/, 'n'],
  [/^wr/, 'r'],
  [/pp?h/g, 'f'],
  [/sh/g, 'S'],
  [/t?ch/g, 'C'],
  [/ck|qu?/g, 'k'],
  [/gh/g, ''],
  [/c(?=[eiy])/g, 's'],
  [/c/g, 'k'],
  [/d?g(?=[eiy])/g, 'j'],
  [/x/g, 'ks'],
  [/z/g, 's'],
  [/ee|ea|ie|y/g, 'i'],
  [/oo|ou|ew/g, 'u'],
  [/ai|ei/g, 'e'],
  [/au|aw|ow/g, 'o'],
  [/(.)\1+/g, '$1'],
]

const heard = new Map<string, string>()

/**
 * How a word sounds, roughly. Vowels in the middle of a word are mumbled, so
 * they all count as the same. The first and last ones keep words apart: "patch"
 * is not "peach".
 */
export function soundOf(key: string): string {
  const known = heard.get(key)
  if (known !== undefined) return known
  const sound = SOUNDS.reduce((text, [from, to]) => text.replace(from, to), key)
  const first = sound.search(/[aeiou]/)
  const result = sound.slice(0, first + 1) + sound.slice(first + 1).replace(/[aeiou]+(?=.)/g, 'e')
  heard.set(key, result)
  return result
}

const sortLetters = (word: string) => [...word].sort().join('')

/** How far off a guess is, if it is close enough to be a misspelling of `key`. Otherwise null. */
export function misspelling(guess: string, key: string): number | null {
  if (Math.abs(guess.length - key.length) > 4) return null
  const letters = editDistance(guess, key)
  // People rarely get the first letter wrong, and requiring it keeps
  // different words apart, such as Corona and Verona.
  const allowed = TYPO_RULES.find((rule) => key.length >= rule.minLength)?.maxTypos ?? 0
  if (guess[0] === key[0] && letters <= allowed) return letters
  if (key.length < 5) return null
  if (guess[0] === key[0] && letters === 1 && sortLetters(guess) === sortLetters(key)) return letters

  return soundOf(guess) === soundOf(key) ? letters : null
}
