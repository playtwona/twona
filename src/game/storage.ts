import { getPrompt, hasPrompt } from './content'
import type { Run } from './run'
import { NO_STREAK, type Streak } from './streaks'
import type { Day } from './types'

export const STORAGE_KEY = 'double-duty'
export const STORAGE_VERSION = 1

export interface SaveData {
  version: typeof STORAGE_VERSION
  /** The daily game in progress or last finished, and the day it belongs to. */
  daily: { day: Day; run: Run } | null
  /** Final score of every finished day. A day listed here cannot be played again. */
  scores: Record<Day, number>
  streak: Streak
}

type Store = Pick<Storage, 'getItem' | 'setItem'>

export const emptySave = (): SaveData => ({
  version: STORAGE_VERSION,
  daily: null,
  scores: {},
  streak: NO_STREAK,
})

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
const isCount = (value: unknown) => Number.isInteger(value) && (value as number) >= 0
const isDay = (value: unknown) => typeof value === 'string' && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
const isTextList = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === 'string')

/** Also rejects a run whose prompts have since been removed from the content. */
function isDaily(value: unknown): boolean {
  if (!isObject(value) || !isDay(value.day) || !isObject(value.run)) return false
  const { promptIds, index, phase, deadline, found, rejected } = value.run
  return (
    isTextList(promptIds) &&
    promptIds.every(hasPrompt) &&
    isCount(index) &&
    (index as number) < promptIds.length &&
    ['ready', 'playing', 'reveal', 'finished'].includes(phase as string) &&
    (phase === 'playing' ? Number.isFinite(deadline) : deadline === null) &&
    [found, rejected].every(
      (lists) => Array.isArray(lists) && lists.length === promptIds.length && lists.every(isTextList),
    )
  )
}

function isStreak(value: unknown): boolean {
  return (
    isObject(value) &&
    isCount(value.current) &&
    isCount(value.best) &&
    (value.lastDay === null || isDay(value.lastDay))
  )
}

/**
 * Read saved data without ever crashing. Unusable data gives a fresh start. If
 * only the game in progress is unusable, the scores and streak are kept.
 */
export function load(store: Store): SaveData {
  try {
    const data = JSON.parse(store.getItem(STORAGE_KEY) ?? 'null') as SaveData | null
    if (data?.version !== STORAGE_VERSION) return emptySave()
    if (!isObject(data.scores) || !Object.values(data.scores).every(isCount)) return emptySave()
    if (!isStreak(data.streak)) return emptySave()
    return { ...data, daily: usableDaily(data.daily) }
  } catch {
    return emptySave()
  }
}

/** A damaged game in progress is dropped on its own, so it can't take the streak with it. */
function usableDaily(daily: SaveData['daily']): SaveData['daily'] {
  if (!daily || !isDaily(daily)) return null
  const { run } = daily
  // An answer may have been renamed or removed since this was saved.
  const found = run.found.map((words, i) =>
    words.filter((text) => getPrompt(run.promptIds[i]!).answers.some((a) => a.text === text)),
  )
  return { ...daily, run: { ...run, found } }
}

const PHASES = ['ready', 'playing', 'reveal', 'finished']

/** How far along a save is. Used so a stale tab can never overwrite newer progress. */
export function isAhead(one: SaveData, two: SaveData): boolean {
  if (Object.keys(one.scores).some((day) => !(day in two.scores))) return true
  if (!one.daily || !two.daily) return false
  if (one.daily.day !== two.daily.day) return one.daily.day > two.daily.day
  const steps = ({ run }: { run: Run }) => [run.index * PHASES.length + PHASES.indexOf(run.phase), run.found.flat().length]
  const [step1, found1] = steps(one.daily)
  const [step2, found2] = steps(two.daily)
  return step1! > step2! || (step1 === step2 && found1! > found2!)
}

/** Save. Returns false if the browser refuses, for example in some private windows. */
export function save(store: Store, data: SaveData): boolean {
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
