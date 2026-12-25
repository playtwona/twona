import { describe, expect, it } from 'vitest'
import { POINTS, PROMPTS_PER_DAY } from '../src/game/config'
import { allPrompts, getPrompt, schedule } from '../src/game/content'
import { answerKeys, checkGuess, pluralForms } from '../src/game/matching'
import { puzzleFor } from '../src/game/puzzles'

describe.each(allPrompts.map((p) => [p.id, p] as const))('prompt %s', (_id, prompt) => {
  const main = prompt.answers.filter((a) => !a.extra)

  it('has the right number of answers', () => {
    expect(main.length).toBeGreaterThanOrEqual(4)
    expect(main.length).toBeLessThanOrEqual(15)
    expect(main.filter((a) => a.points === POINTS.obvious).length).toBeGreaterThanOrEqual(2)
    expect(main.filter((a) => a.points === POINTS.sneaky).length).toBeGreaterThanOrEqual(1)
  })

  it('has complete fields', () => {
    expect(prompt.categoryA && prompt.categoryB).toBeTruthy()
    expect(['easy', 'medium', 'hard']).toContain(prompt.difficulty)
    expect(['closed', 'leaky', 'open']).toContain(prompt.coverage)
    for (const answer of prompt.answers) {
      expect(Object.values(POINTS), answer.text).toContain(answer.points)
      expect(answerKeys(answer).every(Boolean), answer.text).toBe(true)
      expect(typeof answer.note).toBe('string')
    }
  })

  it('has no two answers that share a spelling', () => {
    const owner = new Map<string, string>()
    for (const answer of prompt.answers) {
      for (const form of new Set(answerKeys(answer).flatMap((key) => [...pluralForms(key)]))) {
        expect(owner.get(form) ?? answer.text, `"${form}"`).toBe(answer.text)
        owner.set(form, answer.text)
      }
    }
  })

  it('accepts every answer and alias as itself', () => {
    for (const answer of prompt.answers) {
      for (const text of [answer.text, ...answer.aliases]) {
        expect(checkGuess(prompt.answers, [], text)).toEqual({ kind: 'hit', answer })
      }
    }
  })
})

describe('schedule', () => {
  const days = [...schedule.rotation, ...Object.values(schedule.dated)]
  const everyId = [...days.flat(), ...schedule.practice]

  it('has 7 days and 15 practice prompts, with none used twice', () => {
    // Changing this length would change the puzzle on every later day. Use `dated` instead.
    expect(schedule.rotation).toHaveLength(7)
    for (const day of Object.keys(schedule.dated)) expect(puzzleFor(day), day).not.toBeNull()
    expect(schedule.practice.length).toBeGreaterThanOrEqual(15)
    expect(new Set(everyId).size).toBe(everyId.length)
    expect(new Set(allPrompts.map((p) => p.id)).size).toBe(allPrompts.length)
    everyId.forEach(getPrompt)
  })

  it.each(days.map((ids, i) => [i + 1, ids] as const))('day %i is well mixed', (_n, ids) => {
    const prompts = ids.map(getPrompt)
    expect(prompts).toHaveLength(PROMPTS_PER_DAY)
    expect(prompts[0]!.difficulty).toBe('easy')
    expect(new Set(prompts.map((p) => p.difficulty)).size).toBeGreaterThan(1)
    const pairs = prompts.map((p) => `${p.categoryA}|${p.categoryB}`)
    expect(new Set(pairs).size).toBe(pairs.length)
  })
})
