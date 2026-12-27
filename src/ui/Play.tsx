import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { MAX_GUESS_LENGTH, PROMPT_SECONDS } from '../game/config'
import { wasRespelled, type GuessResult } from '../game/matching'
import { msLeft, type Run } from '../game/run'
import { bestCatch, zoneOf } from '../game/scoring'
import type { Prompt } from '../game/types'
import { useNow } from './clock'
import { Header } from './Header'
import { Hooks } from './Hooks'
import { sounds } from './sound'
import { Word } from './Word'
import { pairName } from './words'

interface Props {
  prompt: Prompt
  run: Run
  score: number
  left: ReactNode
  onGuess: (text: string) => GuessResult | null
  /** The prompt is over. `text` is whatever is still in the box. */
  onFinish: (text: string) => void
}

const lengthClass = (text: string) => (text.length <= 14 ? 'short' : text.length <= 26 ? 'medium' : 'long')

const shorten = (text: string) => (text.length > 22 ? `${text.slice(0, 21)}…` : text)

/** Letters in the longest word, which decides how big a category can be set in a column. */
const longest = (text: string) => Math.max(...text.split(' ').map((word) => word.length))

const TICKS = Array.from({ length: PROMPT_SECONDS }, (_, i) => i)

export function Play({ prompt, run, score, left, onGuess, onFinish }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const list = useRef<HTMLUListElement>(null)
  const [last, setLast] = useState<{ id: number; text: string; kind: string; typed?: string } | null>(null)
  const ms = msLeft(run, useNow(100))
  const seconds = Math.ceil(ms / 1000)
  const found = run.found[run.index]!
  const best = bestCatch(prompt, found)

  useEffect(() => input.current?.focus({ preventScroll: true }), [])

  useEffect(() => {
    if (ms === 0) onFinish(input.current?.value ?? '')
  }, [ms, onFinish])

  useEffect(() => {
    if (seconds > 0 && seconds <= 5) sounds.lastSeconds()
  }, [seconds])

  // Keep the newest word in view, also when the on-screen keyboard squeezes the list.
  useEffect(() => {
    const box = list.current!
    const toEnd = () => (box.scrollTop = box.scrollHeight)
    toEnd()
    const watcher = new ResizeObserver(toEnd)
    watcher.observe(box)
    return () => watcher.disconnect()
  }, [found.length])

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const field = input.current!
    const text = field.value.trim()
    field.value = ''
    field.focus({ preventScroll: true })
    const result = onGuess(text)
    if (!result || result.kind === 'empty') return
    setLast({
      id: (last?.id ?? 0) + 1,
      text: result.kind === 'miss' ? shorten(text) : result.answer.text,
      kind: result.kind,
      typed: result.kind === 'hit' && wasRespelled(result.answer, text) ? shorten(text) : undefined,
    })
  }

  return (
    <>
      <Header left={left}>
        <span className="number">{score} {score === 1 ? 'pt' : 'pts'}</span>
      </Header>
      <main className="play">
        <h1 className="visually-hidden">
          {prompt.categoryA} and {prompt.categoryB}
        </h1>
        <div className="zone zone-a" aria-hidden="true">
          <p className={`category ${lengthClass(prompt.categoryA)}`} style={{ '--longest': longest(prompt.categoryA) } as CSSProperties}>
            {prompt.categoryA}
          </p>
        </div>

        <div className="overlap">
          <div className="timer" data-hurry={seconds <= 5}>
            <Hooks used={found.length} />
            <span className="timer-ticks" aria-hidden="true">
              {TICKS.map((i) => (
                <i key={i} data-spent={i >= seconds} />
              ))}
            </span>
            <span className="timer-seconds" role="timer" aria-label={`${seconds} seconds left`}>
              {seconds}
            </span>
          </div>

          <ul className="found" ref={list} aria-label="Found so far">
            {found.map((text) => {
              const answer = prompt.answers.find((a) => a.text === text)!
              const again = last?.kind === 'repeat' && last.text === text
              return (
                <li key={text} data-best={answer === best}>
                  <Word
                    key={again ? last.id : text}
                    text={text}
                    deep={answer.depth > 3}
                    nudge={again}
                  />
                  <span className="found-zone">
                    {zoneOf(answer).name}, {zoneOf(answer).points}
                  </span>
                </li>
              )
            })}
          </ul>

          <form className="guess" onSubmit={submit}>
            <p className="guess-note" aria-hidden="true">
              {last?.kind === 'miss' && (
                <span key={last.id} className="rejected" data-word={last.text}>
                  {last.text}
                </span>
              )}
              {last?.typed && (
                <span key={last.id} className="fades">
                  “{last.typed}” is {last.text}
                </span>
              )}
              {last?.kind === 'repeat' && (
                <span key={last.id} className="fades">
                  Already got it
                </span>
              )}
            </p>
            <div className="guess-row">
              <input
                ref={input}
                type="text"
                aria-label={`${pairName(prompt)}. Name something that fits both`}
                placeholder={found.length === 0 ? 'What’s both?' : undefined}
                maxLength={MAX_GUESS_LENGTH}
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck={false}
                enterKeyHint="go"
              />
              <button type="submit">Enter</button>
            </div>
          </form>
        </div>

        <div className="zone zone-b">
          <p
            className={`category ${lengthClass(prompt.categoryB)}`}
            style={{ '--longest': longest(prompt.categoryB) } as CSSProperties}
            aria-hidden="true"
          >
            {prompt.categoryB}
          </p>
          <button type="button" className="text-button" onClick={() => onFinish(input.current?.value ?? '')}>
            I’m done
          </button>
        </div>
      </main>
    </>
  )
}
