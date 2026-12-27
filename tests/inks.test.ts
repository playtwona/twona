import { expect, it } from 'vitest'
import { contrast, HOME_INKS, INK, INK_PAIRS, multiply, PAPER } from '../src/ui/inks'

it.each([...INK_PAIRS, HOME_INKS].map((inks, i) => [i + 1, inks] as const))('ink pair %i keeps text readable', (_n, inks) => {
  expect(contrast(INK, multiply(PAPER, inks.a))).toBeGreaterThanOrEqual(4.5)
  expect(contrast(INK, multiply(PAPER, inks.b))).toBeGreaterThanOrEqual(4.5)
  expect(contrast(PAPER, inks.mix)).toBeGreaterThanOrEqual(4.5)
})
