import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import { ZONES } from '../game/config'
import { bestCatch, missedByZone, zoneOf } from '../game/scoring'
import type { Prompt } from '../game/types'
import { Fish } from './Fish'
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

export function Reveal({ prompt, found, rejected, left, review = false, isDisputed, onDispute, disputeList, children }: Props) {
  const heading = useRef<HTMLHeadingElement>(null)
  const best = bestCatch(prompt, found)
  const others = found.filter((text) => text !== best?.text)
  const missed = missedByZone(prompt, found)
  const top = best !== null && best.depth === ZONES.length

  // The heading takes focus, not the button, so an Enter meant for a last guess can't skip the reveal.
  useEffect(() => {
    window.scrollTo(0, 0)
    heading.current?.focus({ preventScroll: true })
    if (!review) sounds.reveal(best?.depth ?? 0)
  }, [])

  let order = 0
  return (
    <>
      <Header left={left} />
      <main className="reveal" data-review={review}>
        <div className="reveal-top">
          <h1 ref={heading} tabIndex={-1}>
            {best === null ? 'No bites' : top ? 'A Twona!' : zoneOf(best).name}
          </h1>
          {top && <Fish className="reveal-fish" />}
          <p className="reveal-pair">{pairName(prompt)}</p>
          {best ? (
            <p className="reveal-got">
              <strong>{best.text}</strong> scored {plural(zoneOf(best).points, 'point')}.
              {others.length > 0 && ` You also had ${others.join(' and ')}.`}
            </p>
          ) : (
            <p className="reveal-got">Nothing this time. Here’s what was down there.</p>
          )}
          <div className="reveal-actions">{children}</div>
        </div>

        <div className="reveal-missed">
          {missed.map(({ zone, answers }) => {
            const deep = answers[0]!.depth > 3
            return (
              <section key={zone.name}>
                <h2>
                  {zone.name}, {zone.points} points
                </h2>
                <ul className={deep ? 'deep-list' : 'shallow-list'}>
                  {answers.map((a) => {
                    const at = Math.min(order++, 14)
                    return (
                      <li key={a.text}>
                        <Word text={a.text} deep={deep} order={at} still={review} />
                        {deep && a.note && (
                          <span className="note" style={{ '--order': at } as CSSProperties}>
                            {a.note}
                          </span>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </section>
            )
          })}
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
