import { allPrompts, getPrompt } from './content'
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

/** Read saved data. Missing, damaged or unknown data gives a fresh start, never a crash. */
export function load(store: Store): SaveData {
  try {
    const data = JSON.parse(store.getItem(STORAGE_KEY) ?? 'null') as SaveData | null
    if (data?.version !== STORAGE_VERSION || !data.scores || !data.streak) return emptySave()
    return { ...data, daily: usableDaily(data.daily) }
  } catch {
    return emptySave()
  }
}

const isListPer = (lists: unknown, count: number) =>
  Array.isArray(lists) && lists.length === count && lists.every(Array.isArray)

/** A damaged game in progress is dropped on its own, so it can't take the streak with it. */
function usableDaily(daily: SaveData['daily']): SaveData['daily'] {
  const run = daily?.run
  if (!daily || !run) return null
  const usable =
    Array.isArray(run?.promptIds) &&
    run.promptIds.every((id) => allPrompts.some((prompt) => prompt.id === id)) &&
    Number.isInteger(run.index) && run.index >= 0 && run.index < run.promptIds.length &&
    ['ready', 'playing', 'reveal', 'finished'].includes(run.phase) &&
    (run.phase !== 'playing' || Number.isFinite(run.deadline)) &&
    isListPer(run.found, run.promptIds.length) &&
    isListPer(run.rejected, run.promptIds.length)
  if (!usable) return null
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
