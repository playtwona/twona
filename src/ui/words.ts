import type { Prompt } from '../game/types'

const lowerFirst = (text: string) => text[0]!.toLowerCase() + text.slice(1)

export const pairName = (prompt: Prompt) => `${prompt.categoryA} + ${lowerFirst(prompt.categoryB)}`

export const plural = (count: number, one: string, many = `${one}s`) => `${count} ${count === 1 ? one : many}`
