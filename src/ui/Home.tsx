import { useEffect, useRef } from 'react'
import { PROMPT_SECONDS, PROMPTS_PER_DAY } from '../game/config'
import { Header } from './Header'

interface Props {
  /** Null when there is no puzzle to play today. */
  puzzleNumber: number | null
  /** Today's score, if today was already played but its answers are gone. */
  playedScore: number | null
  streak: number
  canSave: boolean
  /** Coming back from practice: put keyboard focus here, not nowhere. */
  takeFocus: boolean
  onPlay: () => void
  onPractice: () => void
}

export function Home({ puzzleNumber, playedScore, streak, canSave, takeFocus, onPlay, onPractice }: Props) {
  const main = useRef<HTMLElement>(null)
  useEffect(() => {
    if (takeFocus) main.current?.focus({ preventScroll: true })
  }, [takeFocus])

  return (
    <>
      <Header left={streak > 0 ? `${streak}-day streak` : ''} />
      <main className="home" ref={main} tabIndex={-1}>
        <h1 className="home-title">
          <span className="home-double">Double</span> <span className="home-duty">Duty</span>
        </h1>
        <div className="home-middle">
          {puzzleNumber === null ? (
            <p>The first puzzle isn’t out yet. Check your device’s date.</p>
          ) : playedScore !== null ? (
            <p>You’ve played this one. You scored {playedScore}.</p>
          ) : (
            <button type="button" className="big-button" onClick={onPlay}>
              Play No. {puzzleNumber}
            </button>
          )}
        </div>
        <p className="home-rules">
          Two categories, {PROMPT_SECONDS} seconds. Name everything that fits both. {PROMPTS_PER_DAY} pairs a day.
        </p>
        <div className="home-example">
          <p>
            Say it’s a month, and something an army does. That’s <strong>March</strong>. The obvious ones score 1, the
            sneaky ones 3, and a wrong guess costs nothing.
          </p>
          {!canSave && <p>This browser isn’t letting us save, so refreshing will lose your game.</p>}
          <button type="button" className="text-button" onClick={onPractice}>
            Practice first
          </button>
        </div>
      </main>
    </>
  )
}
