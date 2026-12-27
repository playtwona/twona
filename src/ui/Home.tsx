import { useEffect, useRef } from 'react'
import { CASTS_PER_PROMPT, PROMPT_SECONDS, ZONES } from '../game/config'
import { Header } from './Header'
import logo from './logo.webp'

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
        <h1>
          <img className="home-logo" src={logo} alt="Twona" width="1100" height="701" />
        </h1>
        <div className="home-middle">
          <p className="home-rules">Name something that fits both. The fewer people who’d think of it, the deeper you fish.</p>
          {puzzleNumber === null ? (
            <p>The first puzzle isn’t out yet. Check your device’s date.</p>
          ) : playedScore !== null ? (
            <p>You’ve played this one. You scored {playedScore}.</p>
          ) : (
            <button type="button" className="big-button" onClick={onPlay}>
              Play No. {puzzleNumber}
            </button>
          )}
          <button type="button" className="text-button" onClick={onPractice}>
            Practice first
          </button>
          {!canSave && <p>This browser isn’t letting us save, so refreshing will lose your game.</p>}
        </div>
        <div className="home-how">
          <p>
            A month, and something an army does? <strong>March</strong>. You get {PROMPT_SECONDS} seconds and{' '}
            {CASTS_PER_PROMPT} right answers a round, and only the deepest one scores.
          </p>
          <ol className="zones">
            {ZONES.map((zone) => (
              <li key={zone.name}>
                <span aria-hidden="true">{zone.emoji}</span>
                <span>{zone.name}</span>
                <strong>{zone.points}</strong>
              </li>
            ))}
          </ol>
        </div>
      </main>
    </>
  )
}
