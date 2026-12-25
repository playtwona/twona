import type { CSSProperties } from 'react'

interface Props {
  text: string
  sneaky: boolean
  /** Position in a sequence, to print words one after another. */
  order?: number
  still?: boolean
  nudge?: boolean
}

/** An answer, printed in two plates that slide into register. */
export function Word({ text, sneaky, order = 0, still = false, nudge = false }: Props) {
  const motion = nudge ? 'nudge' : still ? 'still' : 'print'
  return (
    <span className={`word ${motion}`} data-sneaky={sneaky} data-word={text} style={{ '--order': order } as CSSProperties}>
      {text}
      {sneaky && <span className="visually-hidden"> (sneaky)</span>}
    </span>
  )
}
