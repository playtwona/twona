import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { POINTS } from '../game/config'
import { missedAnswers, promptScore } from '../game/scoring'
import type { Answer, Prompt } from '../game/types'
import { Header } from './Header'
import { sounds } from './sound'
import { Word } from './Word'
import { pairName, plural } from './words'

interface Props {
  prompt: Prompt
  found: string[]
  rejected: string[]
  left: ReactNode
  /** Looking back from the results page: no sound or animation. */
  review?: boolean
  isDisputed: (guess: string) => boolean
  onDispute: (guess: string) => void
  disputeList: ReactNode
  children: ReactNode
}

const isSneaky = (answer: Answer) => answer.points === POINTS.sneaky

export function Reveal({ prompt, found, rejected, left, review = false, isDisputed, onDispute, disputeList, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const { main, extras } = missedAnswers(prompt, found)
  const sneaky = main.filter(isSneaky)
  const obvious = main.filter((a) => !isSneaky(a))
  const got = prompt.answers.filter((a) => found.includes(a.text))

  // The heading takes focus, not the button, so an Enter meant for a last guess can't skip the reveal.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
    if (!review) sounds.reveal(main.length)
  }, [])

  return (
    <>
      <Header left={left} />
      <main className="reveal" data-review={review}>
        <div className="reveal-top">
          <h1 ref={heading} tabIndex={-1}>
            {main.length === 0 ? 'You got the lot' : `${main.length} got away`}
          </h1>
          <p className="reveal-pair">{pairName(prompt)}</p>
          {got.length > 0 ? (
            <div className="reveal-got">
              <p>
                You found {got.length}, for {plural(promptScore(prompt, found), 'point')}:
              </p>
              <p>{got.map((a) => a.text).join(', ')}</p>
            </div>
          ) : (
            <p className="reveal-got">Nothing this time. Here’s what we had.</p>
          )}
          <div className="reveal-actions">{children}</div>
        </div>

        <div className="reveal-missed">
          {sneaky.length > 0 && (
            <section>
              <h2>Sneaky, {POINTS.sneaky} points each</h2>
              <ul className="sneaky-list">
                {sneaky.map((a, i) => (
                  <li key={a.text}>
                    <Word text={a.text} sneaky order={i} still={review} />
                    {a.note && (
                      <span className="note" style={{ '--order': i } as CSSProperties}>
                        {a.note}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
          {obvious.length > 0 && (
            <section>
              <h2>Obvious, 1 point each</h2>
              <ul className="obvious-list">
                {obvious.map((a, i) => (
                  <li key={a.text}>
                    <Word text={a.text} sneaky={false} order={sneaky.length + i} still={review} />
                  </li>
                ))}
              </ul>
            </section>
          )}
          {extras.length > 0 && (
            <section>
              <h2>We’d also have taken</h2>
              <p>{extras.map((a) => a.text).join(', ')}</p>
            </section>
          )}
          {rejected.length > 0 && (
            <section>
              <h2>You also tried</h2>
              <ul className="tried">
                {rejected.map((guess) => (
                  <li key={guess}>
                    <span>{guess}</span>
                    <button
                      type="button"
                      className="text-button"
                      aria-label={isDisputed(guess) ? `Noted: ${guess}. Undo` : `This should count: ${guess}`}
                      onClick={() => onDispute(guess)}
                    >
                      {isDisputed(guess) ? 'Noted' : 'This should count'}
                    </button>
                  </li>
                ))}
              </ul>
              <div className="dispute-list">{disputeList}</div>
            </section>
          )}
        </div>
      </main>
    </>
  )
}
