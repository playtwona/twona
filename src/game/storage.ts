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
    return data
  } catch {
    return emptySave()
  }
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
