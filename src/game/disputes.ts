/** Guesses the player thinks should have counted. Kept on this device until they copy them out. */
import type { Prompt } from './types'

export interface Dispute {
  promptId: string
  guess: string
}

export const DISPUTES_KEY = 'double-duty-disputes'
type Store = Pick<Storage, 'getItem' | 'setItem'>

export function loadDisputes(store: Store): Dispute[] {
  try {
    const data: unknown = JSON.parse(store.getItem(DISPUTES_KEY) ?? '[]')
    if (!Array.isArray(data)) return []
    return data.filter((d) => typeof d?.promptId === 'string' && typeof d?.guess === 'string')
  } catch {
    return []
  }
}

export function saveDisputes(store: Store, disputes: Dispute[]): void {
  try {
    store.setItem(DISPUTES_KEY, JSON.stringify(disputes))
  } catch {
    // Storage is blocked: the list still works until the page closes.
  }
}

const same = (a: Dispute, b: Dispute) => a.promptId === b.promptId && a.guess === b.guess

export const isDisputed = (list: Dispute[], item: Dispute) => list.some((d) => same(d, item))

export const toggleDispute = (list: Dispute[], item: Dispute): Dispute[] =>
  isDisputed(list, item) ? list.filter((d) => !same(d, item)) : [...list, item]

export function disputesText(list: Dispute[], find: (id: string) => Prompt | undefined): string {
  return list
    .map(({ promptId, guess }) => {
      const prompt = find(promptId)
      return `${guess}: ${prompt ? `${prompt.categoryA} + ${prompt.categoryB}` : promptId}`
    })
    .join('\n')
}
