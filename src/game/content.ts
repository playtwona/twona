/**
 * The only place that knows where prompts come from. If paid content later
 * moves to a server, this is the file that changes.
 */
import promptData from '../../content/prompts.json'
import scheduleData from '../../content/schedule.json'
import type { Prompt } from './types'

export const allPrompts = promptData as Prompt[]
export const schedule: { daily: string[][]; practice: string[] } = scheduleData

const byId = new Map(allPrompts.map((prompt) => [prompt.id, prompt]))

export function getPrompt(id: string): Prompt {
  const prompt = byId.get(id)
  if (!prompt) throw new Error(`No prompt with id "${id}"`)
  return prompt
}
