import { expect, it } from 'vitest'
import { getPrompt } from '../src/game/content'
import { disputesText, isDisputed, loadDisputes, saveDisputes, toggleDispute } from '../src/game/disputes'
import { MAX_REJECTED } from '../src/game/config'
import { guess, newRun, startPrompt } from '../src/game/run'
import { emptySave, load, STORAGE_KEY } from '../src/game/storage'

const T0 = 1_800_000_000_000
const cars = getPrompt('animal-car')

it('remembers rejected guesses once each, up to a limit', () => {
  let run = startPrompt(newRun(['animal-car']), T0)
  for (const text of ['Wombat', 'wombat', ' WOMBAT ', 'jaguar']) run = guess(run, cars, text, T0 + 1).run
  expect(run.rejected).toEqual([['Wombat']])
  for (let i = 0; i < 100; i++) run = guess(run, cars, `zzz${i}qqq`, T0 + 1).run
  expect(run.rejected[0]).toHaveLength(MAX_REJECTED)
})

it('toggles, stores and prints disputes', () => {
  const item = { promptId: 'animal-car', guess: 'wombat' }
  const list = toggleDispute([], item)
  expect(isDisputed(list, item)).toBe(true)
  expect(toggleDispute(list, item)).toEqual([])
  const box = new Map<string, string>()
  const store = { getItem: (k: string) => box.get(k) ?? null, setItem: (k: string, v: string) => void box.set(k, v) }
  saveDisputes(store, list)
  expect(loadDisputes(store)).toEqual(list)
  expect(disputesText(list, getPrompt)).toBe('wombat: An animal + A car model')
  expect(loadDisputes({ ...store, getItem: () => '{"not":"a list"}' })).toEqual([])
})

it('drops a damaged game but keeps the streak', () => {
  const streak = { current: 4, best: 9, lastDay: '2026-12-28' }
  for (const run of [undefined, {}, { ...newRun(['animal-car']), promptIds: ['gone'] }, { ...newRun(['animal-car']), found: [] }]) {
    const raw = JSON.stringify({ ...emptySave(), streak, daily: { day: '2026-12-29', run } })
    const data = load({ getItem: (k) => (k === STORAGE_KEY ? raw : null), setItem: () => {} })
    expect(data.daily).toBeNull()
    expect(data.streak).toEqual(streak)
  }
})
