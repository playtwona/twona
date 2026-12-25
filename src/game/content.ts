/**
 * The only place that knows where prompts come from. If paid content later
 * moves to a server, this is the file that changes.
 */
import promptData from '../../content/prompts.json'
import scheduleData from '../../content/schedule.json'
import type { Day, Prompt } from './types'

export const allPrompts = promptData as Prompt[]

interface Schedule {
  /** Repeats forever from the first day. Never change its length: every later day would shift. */
  rotation: string[][]
  /** New puzzles, by the day they appear. A day listed here replaces that day's repeat. */
  dated: Record<Day, string[]>
  practice: string[]
}
export const schedule: Schedule = scheduleData

const byId = new Map(allPrompts.map((prompt) => [prompt.id, prompt]))

export const hasPrompt = (id: string) => byId.has(id)

export function getPrompt(id: string): Prompt {
  const prompt = byId.get(id)
  if (!prompt) throw new Error(`No prompt with id "${id}"`)
  return prompt
}
