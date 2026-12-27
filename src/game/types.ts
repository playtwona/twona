export interface Answer {
  text: string
  aliases: string[]
  /** How niche it is: 1 is what everyone says first, 5 is what almost nobody does. */
  depth: 1 | 2 | 3 | 4 | 5
  /** Why it fits both categories. */
  note: string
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
