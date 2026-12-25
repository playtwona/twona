export interface Answer {
  text: string
  aliases: string[]
  points: number
  /** Why it fits both categories. */
  note: string
  /** Fair but obscure: scores if typed, but not part of the main list. */
  extra?: boolean
}

export interface Prompt {
  id: string
  categoryA: string
  categoryB: string
  difficulty: 'easy' | 'medium' | 'hard'
  coverage: 'closed' | 'leaky' | 'open'
  answers: Answer[]
  leftOut: string
}

/** A calendar day as YYYY-MM-DD, with no time zone attached. */
export type Day = string
