import { describe, expect, it } from 'vitest'
import { getPrompt } from '../src/game/content'
import { checkGuess, normalize } from '../src/game/matching'
import { editDistance } from '../src/game/spelling'
import type { Answer } from '../src/game/types'
import misspellings from './misspellings.json'

const answers = (...texts: string[]): Answer[] =>
  texts.map((text) => ({ text, aliases: [], depth: 1 as const, note: '' }))

const hit = (list: Answer[], guess: string) => {
  const result = checkGuess(list, [], guess)
  return result.kind === 'hit' ? result.answer.text : result.kind
}

describe('normalize', () => {
  it.each([
    ['  Milky   WAY ', 'milkyway'],
    ['Hermès', 'hermes'],
    ["Bee's Knees", 'beesknees'],
    ['flip-flop', 'flipflop'],
    ['Arm & Hammer', 'armandhammer'],
    ['The Game of Life', 'gameoflife'],
    ['the', 'the'],
    ['Theodore', 'theodore'],
    ['!!!', ''],
  ])('%s -> %s', (input, expected) => expect(normalize(input)).toBe(expected))
})

describe('checkGuess', () => {
  it('accepts aliases', () => {
    expect(hit(getPrompt('animal-car').answers, 'the sting-ray')).toBe('Stingray')
  })

  it('accepts simple plurals in both directions', () => {
    const list = answers('Daisy', 'Peach', 'Rose', 'Eagles', 'Blue Jays', 'Toe')
    expect(hit(list, 'daisies')).toBe('Daisy')
    expect(hit(list, 'peaches')).toBe('Peach')
    expect(hit(list, 'roses')).toBe('Rose')
    expect(hit(list, 'eagle')).toBe('Eagles')
    expect(hit(list, 'blue jay')).toBe('Blue Jays')
    expect(hit(list, 'toes')).toBe('Toe')
  })

  it('allows wrong letters on long words, and more when it still sounds right', () => {
    expect(hit(answers('Philadelphia'), 'philedelpia')).toBe('Philadelphia')
    expect(hit(answers('Barracuda'), 'barakuda')).toBe('Barracuda')
    expect(hit(answers('Viper'), 'vipar')).toBe('Viper')
    expect(hit(answers('Bagel'), 'bagle')).toBe('Bagel')
    expect(hit(answers('Sapphire'), 'safire')).toBe('Sapphire')
  })

  it('does not stretch one word into another', () => {
    const pairs = [['Rose', 'rise'], ['Peach', 'patch'], ['Crane', 'crown'], ['Quail', 'kale'], ['Olympus', 'olympia'], ['Pierre', 'poor']]
    for (const [answer, guess] of pairs) expect(hit(answers(answer!), guess!), guess).toBe('miss')
  })

  it('refuses a typo that is equally close to two answers', () => {
    expect(hit(answers('Marlin', 'Martin'), 'marrin')).toBe('miss')
    expect(hit(answers('Marlin', 'Martin'), 'martin')).toBe('Martin')
  })

  it('does not turn one real word into another by its first letter', () => {
    expect(hit(getPrompt('euro-city-name').answers, 'Corona')).toBe('miss')
  })

  it('reports repeats, including by alias or typo', () => {
    const list = getPrompt('animal-car').answers
    expect(checkGuess(list, ['Beetle'], 'bug').kind).toBe('repeat')
    expect(checkGuess(list, ['Beetle'], 'beetel').kind).toBe('repeat')
  })

  it('ignores blank guesses', () => {
    expect(hit(answers('Rose'), ' - ')).toBe('empty')
  })
})

it('counts a swap of neighbours as one edit', () => {
  expect(editDistance('mustnag', 'mustang')).toBe(1)
  expect(editDistance('kitten', 'sitting')).toBe(3)
})

it('understands nearly every common misspelling, and never as the wrong answer', () => {
  const missed: string[] = []
  let total = 0
  for (const [id, words] of Object.entries(misspellings)) {
    for (const [answer, spellings] of Object.entries(words as Record<string, string[]>)) {
      for (const spelling of spellings) {
        total += 1
        const got = hit(getPrompt(id).answers, spelling)
        if (got !== answer) missed.push(spelling)
        expect([answer, 'miss'], spelling).toContain(got)
      }
    }
  }
  expect(missed.length / total, missed.join(', ')).toBeLessThan(0.05)
})
