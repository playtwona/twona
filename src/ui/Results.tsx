import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { getPrompt } from '../game/content'
import { runScore } from '../game/daily'
import { msUntilNextDay } from '../game/days'
import type { Run } from '../game/run'
import { bestCatch, zoneOf } from '../game/scoring'
import { shareText } from '../game/share'
import { TOP_POINTS } from '../game/config'
import { percentBeaten, sameCatch } from '../game/standing'
import type { Day } from '../game/types'
import { useNow } from './clock'
import { copyText } from './copy'
import { Everyone } from './Everyone'
import { Haul } from './Haul'
import { Header } from './Header'
import { inksFor } from './inks'
import { useStanding } from './standing'
import { pairName, plural } from './words'

interface Props {
  day: Day
  number: number
  run: Run
  streak: number
  best: number
  /** Today's puzzle is a newer one than this. */
  newPuzzle: boolean
  disputeList: ReactNode
  onNewPuzzle: () => void
  onReview: (index: number) => void
  onPractice: () => void
}

function Countdown() {
  const left = Math.ceil(msUntilNextDay(new Date(useNow(1000))) / 1000)
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    <p>
      Next puzzle in{' '}
      <span className="number">
        {pad(Math.floor(left / 3600))}:{pad(Math.floor(left / 60) % 60)}:{pad(left % 60)}
      </span>
    </p>
  )
}

export function Results(props: Props) {
  const { number, run, streak, best, newPuzzle } = props
  const [shareNote, setShareNote] = useState({ text: '', times: 0 })
  const heading = useRef<HTMLHeadingElement>(null)
  const prompts = run.promptIds.map(getPrompt)
  const catches = prompts.map((prompt, i) => bestCatch(prompt, run.found[i]!))
  const score = runScore(run)
  const { standing, retry } = useStanding(props.day, run.found)
  const beaten = typeof standing === 'object' ? percentBeaten(standing) : null

  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
  }, [])

  const share = async () => {
    const text = shareText(number, prompts, run.found)
    if (typeof navigator.share === 'function' && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ text })
        return
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    const note = (await copyText(text)) ? 'Copied, ready to paste.' : 'Your browser blocked copying.'
    setShareNote((old) => ({ text: note, times: old.times + 1 }))
  }

  return (
    <>
      <Header left={`Twona No. ${number}`} />
      <main className="results">
        <div className="results-score">
          <h1 ref={heading} tabIndex={-1}>
            <span className="results-number">{score}</span> out of {prompts.length * TOP_POINTS}
          </h1>
          {beaten !== null && typeof standing === 'object' && (
            <p className="beaten">
              You beat {beaten}% of the {plural(standing.players - 1, 'other player')} so far.
            </p>
          )}
          <p>
            {streak > 0 ? `${plural(streak, 'day')} in a row.` : 'No streak right now.'}
            {best > streak && ` Your best is ${best}.`}
          </p>
          <button type="button" className="big-button" onClick={share}>
            Share score
          </button>
          <p className="status" role="status">
            <span key={shareNote.times}>{shareNote.text}</span>
          </p>
          {newPuzzle ? (
            <button type="button" className="text-button" onClick={props.onNewPuzzle}>
              Today’s puzzle is ready
            </button>
          ) : (
            <Countdown />
          )}
        </div>

        <div className="results-sheet">
          <h2>Today’s haul</h2>
          <Haul catches={catches} />
          <ol className="catches">
            {prompts.map((prompt, i) => {
              const best = catches[i]!
              const same = typeof standing === 'object' && best ? sameCatch(standing, i) : null
              const inks = inksFor(i)
              const style = { '--ink-a': inks.a, '--ink-b': inks.b } as CSSProperties
              return (
                <li key={prompt.id}>
                  <button type="button" className="catch-row" style={style} onClick={() => props.onReview(i)}>
                    <span className="catch-pair">{pairName(prompt)}</span>
                    <span className="catch-word">{best ? best.text : 'No bites'}</span>
                    <span className="catch-points">
                      {best ? zoneOf(best).points : 0}
                      <span className="visually-hidden"> points</span>
                    </span>
                    {same && <span className="catch-same">{same}</span>}
                  </button>
                </li>
              )
            })}
          </ol>
          <p>Open one to see what else was down there.</p>
          <Everyone standing={standing} onRetry={retry} />
          <div className="results-more">
            <button type="button" className="text-button" onClick={props.onPractice}>
              Play a practice pair
            </button>
            {props.disputeList}
          </div>
        </div>
      </main>
    </>
  )
}
