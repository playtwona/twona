import type { CSSProperties } from 'react'

interface Props {
  text: string
  /** One of the two deepest zones. */
  deep: boolean
  /** Position in a sequence, to show words one after another. */
  order?: number
  still?: boolean
  nudge?: boolean
}

/** An answer, in two colours that slide together. */
export function Word({ text, deep, order = 0, still = false, nudge = false }: Props) {
  const motion = nudge ? 'nudge' : still ? 'still' : 'print'
  return (
    <span className={`word ${motion}`} data-deep={deep} data-word={text} style={{ '--order': order } as CSSProperties}>
      {text}
    </span>
  )
}
