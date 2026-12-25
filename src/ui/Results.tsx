import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { getPrompt } from '../game/content'
import { runScore } from '../game/daily'
import { msUntilNextDay } from '../game/days'
import type { Run } from '../game/run'
import { listedPoints, promptScore } from '../game/scoring'
import { shareText } from '../game/share'
import { useNow } from './clock'
import { copyText } from './copy'
import { Header } from './Header'
import { inksFor } from './inks'
import { plural } from './words'

interface Props {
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
  const score = runScore(run)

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
      <Header left={`Double Duty No. ${number}`} />
      <main className="results">
        <div className="results-score">
          <h1 ref={heading} tabIndex={-1}>
            <span className="results-number">{score}</span> {score === 1 ? 'point' : 'points'}
          </h1>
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
          <h2>How each pair went</h2>
          <ol className="prints">
            {prompts.map((prompt, i) => {
              const inks = inksFor(i)
              const points = promptScore(prompt, run.found[i]!)
              const share = Math.min(1, points / listedPoints(prompt))
              const style = {
                '--ink-a': inks.a,
                '--ink-b': inks.b,
                '--share': share,
              } as CSSProperties
              return (
                <li key={prompt.id}>
                  <button type="button" className="print-row" style={style} onClick={() => props.onReview(i)}>
                    <span className="print-a">{prompt.categoryA}</span>
                    <span className="print-points">
                      {points}
                      <span className="visually-hidden">{points === 1 ? ' point' : ' points'}</span>
                    </span>
                    <span className="print-b">{prompt.categoryB}</span>
                  </button>
                </li>
              )
            })}
          </ol>
          <p>The more you scored, the wider the overlap. Open one to see its answers.</p>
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
