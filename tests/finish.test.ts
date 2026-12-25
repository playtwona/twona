import { expect, it } from 'vitest'
import { LAST_WORD_GRACE_MS, NOT_TYPOS } from '../src/game/config'
import { allPrompts, getPrompt } from '../src/game/content'
import { checkGuess, normalize, pluralForms } from '../src/game/matching'
import { finishPrompt, msLeft, newRun, startPrompt, tick } from '../src/game/run'
import { emptySave, isAhead } from '../src/game/storage'

const T0 = 1_800_000_000_000
const cars = getPrompt('animal-car')
const playing = () => startPrompt(newRun(['animal-car']), T0)

it('scores a right last word, even if the page notices the deadline late', () => {
  for (const at of [T0 + 5_000, T0 + 30_000, T0 + 30_000 + LAST_WORD_GRACE_MS]) {
    expect(finishPrompt(playing(), cars, 'viper', at)).toMatchObject({ phase: 'reveal', found: [['Viper']], rejected: [[]] })
  }
  expect(finishPrompt(playing(), cars, 'vip', T0 + 30_000)).toMatchObject({ phase: 'reveal', found: [[]], rejected: [[]] })
  expect(finishPrompt(playing(), cars, 'viper', T0 + 60_000).found).toEqual([[]])
})

it('keeps counting down after the device clock is moved back', () => {
  const run = tick(playing(), T0 - 600_000)
  expect(msLeft(run, T0 - 590_000)).toBe(20_000)
})

it('never reads one real answer as a typo of another', () => {
  const words = [...allPrompts.flatMap((p) => p.answers.map((a) => a.text)), ...NOT_TYPOS]
  const wrong = new Set<string>()
  for (const prompt of allPrompts) {
    for (const word of words) {
      const result = checkGuess(prompt.answers, [], word)
      if (result.kind !== 'hit') continue
      const forms = pluralForms(normalize(word))
      const names = [result.answer.text, ...result.answer.aliases].map(normalize)
      if (!names.some((name) => [...pluralForms(name)].some((form) => forms.has(form)))) wrong.add(`${word} as ${result.answer.text}`)
    }
  }
  expect([...wrong]).toEqual([])
})

it('knows which of two saves is further along', () => {
  const start = { ...emptySave(), daily: { day: '2026-12-25', run: playing() } }
  const later = { ...start, daily: { day: '2026-12-25', run: finishPrompt(playing(), cars, 'viper', T0) } }
  expect(isAhead(later, start)).toBe(true)
  expect(isAhead(start, later)).toBe(false)
  expect(isAhead(start, start)).toBe(false)
  expect(isAhead({ ...start, scores: { '2026-12-24': 3 } }, later)).toBe(true)
})
