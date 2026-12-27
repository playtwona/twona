import { describe, expect, it } from 'vitest'
import { getPrompt } from '../src/game/content'
import { checkGuess, editDistance, normalize } from '../src/game/matching'
import type { Answer } from '../src/game/types'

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

  it('allows typos on long words only', () => {
    expect(hit(answers('Barracuda'), 'baracuda')).toBe('Barracuda')
    expect(hit(answers('Philadelphia'), 'philedelpia')).toBe('Philadelphia')
    expect(hit(answers('Rose'), 'rise')).toBe('miss')
    expect(hit(answers('Viper'), 'vipar')).toBe('miss')
    expect(hit(answers('Barracuda'), 'barakuda')).toBe('miss')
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
