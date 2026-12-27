import { lazy, Suspense, useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { allPrompts, getPrompt, schedule } from '../game/content'
import { hasPlayed, openDaily, runScore, updateDaily } from '../game/daily'
import { disputesText, DISPUTES_KEY, isDisputed, loadDisputes, saveDisputes, toggleDispute } from '../game/disputes'
import type { GuessResult } from '../game/matching'
import { puzzleFor } from '../game/puzzles'
import { finishPrompt, guess, newRun, nextPrompt, startPrompt, tick, type Run } from '../game/run'
import { zoneOf } from '../game/scoring'
import { isAhead, load, save as store, STORAGE_KEY, type SaveData } from '../game/storage'
import { currentStreak } from '../game/streaks'
import { today, useNow } from './clock'
import { copyText } from './copy'
import { DisputeList } from './DisputeList'
import { Home } from './Home'
import { HOME_INKS, inksFor } from './inks'
import { Plates, type PlateState } from './Plates'
import { Play } from './Play'
import { Results } from './Results'
import { Reveal } from './Reveal'
import { sounds } from './sound'
import { useViewport } from './useViewport'
import { plural } from './words'

const DebugPanel = import.meta.env.DEV
  ? lazy(() => import('./DebugPanel').then((m) => ({ default: m.DebugPanel })))
  : null

/** Time for the waters to roll in before the clock moves. */
const LEAD_IN_MS = 800
const PRACTICE_KEY = 'twona-practice'
/** The day this tab is playing, so a refresh just after midnight can carry on with it. */
const TAB_DAY_KEY = 'twona-tab-day'

interface State {
  save: SaveData
  /** Which game is on screen. */
  mode: 'home' | 'daily' | 'practice'
  practice: Run | null
}

/** Some privacy settings make even touching localStorage throw. */
const storage: Pick<Storage, 'getItem' | 'setItem'> = (() => {
  try {
    return window.localStorage
  } catch {
    return { getItem: () => null, setItem: () => {} }
  }
})()

const canSave = (() => {
  try {
    storage.setItem('twona-check', '1')
    return storage.getItem('twona-check') === '1'
  } catch {
    return false
  }
})()

function tabDay(day?: string): string | null {
  try {
    if (day) sessionStorage.setItem(TAB_DAY_KEY, day)
    return sessionStorage.getItem(TAB_DAY_KEY)
  } catch {
    return null
  }
}

/** A game goes straight back on screen if it was started today, or in this tab before midnight. */
function modeFor({ daily }: SaveData): 'home' | 'daily' {
  if (!daily || daily.run.phase === 'ready') return 'home'
  if (daily.day === today()) return 'daily'
  return daily.run.phase !== 'finished' && daily.day === tabDay() ? 'daily' : 'home'
}

function firstState(): State {
  const save = load(storage)
  return { save, mode: modeFor(save), practice: null }
}

/** The next practice prompt, going round the list in order across visits. */
let practiceTurn: number | null = null
function takePracticeId(): string {
  practiceTurn ??= Number(storage.getItem(PRACTICE_KEY)) || 0
  const id = schedule.practice[practiceTurn % schedule.practice.length]!
  practiceTurn += 1
  try {
    storage.setItem(PRACTICE_KEY, String(practiceTurn))
  } catch {
    // Not remembered between visits.
  }
  return id
}

export function App() {
  useViewport()
  const [state, setState] = useState(firstState)
  const latest = useRef(state)
  const [disputes, setDisputes] = useState(() => loadDisputes(storage))
  const [review, setReview] = useState<number | null>(null)
  const [message, setMessage] = useState({ text: '', id: 0 })
  const announce = useCallback((text: string) => setMessage((old) => ({ text, id: old.id + 1 })), [])
  const [leftPractice, setLeftPractice] = useState(false)
  useNow(1000) // so a page left open notices midnight
  const day = today()

  const show = useCallback((next: State) => {
    if (next.save !== latest.current.save) store(storage, next.save)
    latest.current = next
    setState(next)
  }, [])

  /** Take over what another tab saved. */
  const follow = useCallback((save: SaveData) => {
    const now = latest.current
    latest.current = { ...now, save, mode: now.mode === 'practice' ? 'practice' : modeFor(save) }
    setState(latest.current)
    if (now.mode !== 'practice') setReview(null)
  }, [])

  /** Change the game on screen, whichever it is. The daily is saved as it goes. */
  const updateRun = useCallback(
    (change: (run: Run) => Run) => {
      const now = latest.current
      if (now.mode === 'daily') {
        const stored = load(storage)
        if (isAhead(stored, now.save)) return follow(stored)
      }
      const run = now.mode === 'practice' ? now.practice : now.mode === 'daily' ? now.save.daily?.run : null
      if (!run) return
      const next = change(run)
      if (next === run) return
      if (now.mode === 'practice') show({ ...now, practice: next })
      else show({ ...now, save: updateDaily(now.save, next) })
    },
    [show, follow],
  )

  // Another tab moved the game on: follow it, so one day can't be played twice. A page that was
  // frozen misses the event, so it also looks when it comes back.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) follow(load(storage))
      if (event.key === DISPUTES_KEY || event.key === null) setDisputes(loadDisputes(storage))
    }
    const onReturn = () => {
      const stored = load(storage)
      if (isAhead(stored, latest.current.save)) follow(stored)
    }
    window.addEventListener('storage', onStorage)
    window.addEventListener('pageshow', onReturn)
    document.addEventListener('visibilitychange', onReturn)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener('pageshow', onReturn)
      document.removeEventListener('visibilitychange', onReturn)
    }
  }, [follow])

  const playDaily = () => {
    const now = Date.now()
    const stored = load(storage)
    if (isAhead(stored, latest.current.save)) follow(stored)
    const opened = openDaily(latest.current.save, today(), now)
    if (opened.daily?.day !== today()) return
    tabDay(opened.daily.day)
    sounds.start()
    setReview(null)
    const run = startPrompt(opened.daily.run, now + LEAD_IN_MS)
    show({ ...latest.current, mode: 'daily', save: updateDaily(opened, run) })
  }

  const playPractice = () => {
    sounds.start()
    setReview(null)
    const practice = startPrompt(newRun([takePracticeId()]), Date.now() + LEAD_IN_MS)
    show({ ...latest.current, mode: 'practice', practice })
  }

  const leavePractice = () => {
    const { save } = latest.current
    setLeftPractice(true)
    show({ save, mode: modeFor(save), practice: null })
  }

  const next = () =>
    updateRun((run) => {
      const moved = nextPrompt(run)
      if (moved.phase === 'ready') sounds.start()
      return startPrompt(moved, Date.now() + LEAD_IN_MS)
    })

  const makeGuess = (text: string): GuessResult | null => {
    let result: GuessResult | null = null
    updateRun((run) => {
      const outcome = guess(run, getPrompt(run.promptIds[run.index]!), text, Date.now())
      result = outcome.result
      if (outcome.result?.kind === 'hit') {
        const { answer } = outcome.result
        const zone = zoneOf(answer)
        sounds.hit(answer.depth)
        announce(`${answer.text}. ${zone.name}, ${plural(zone.points, 'point')}`)
      } else if (outcome.result?.kind === 'repeat') {
        sounds.repeat()
        announce(`Already got ${outcome.result.answer.text}`)
      } else if (outcome.result?.kind === 'miss') {
        sounds.miss()
        announce(`${text} isn’t on the list`)
      }
      return outcome.run
    })
    return result
  }

  const finish = useCallback(
    (text: string) =>
      updateRun((run) => finishPrompt(run, getPrompt(run.promptIds[run.index]!), text, Date.now())),
    [updateRun],
  )

  // Catches a clock that was moved back while a prompt was running.
  useEffect(() => {
    const timer = setInterval(() => {
      updateRun((run) => {
        const next = tick(run, Date.now())
        return next.phase === run.phase ? next : run
      })
    }, 1000)
    return () => clearInterval(timer)
  }, [updateRun])

  const changeDisputes = (list: typeof disputes) => {
    saveDisputes(storage, list)
    setDisputes(list)
  }

  const { save, mode } = state
  const run = mode === 'practice' ? state.practice : mode === 'daily' ? (save.daily?.run ?? null) : null
  const puzzle = puzzleFor(day)
  const streak = currentStreak(save.streak, day)

  const phase = run?.phase ?? 'ready'
  const reviewing = phase === 'finished' && review !== null
  const shown = (reviewing ? review : run?.index) ?? 0
  const prompt = run ? getPrompt(run.promptIds[shown]!) : null
  const inks =
    !prompt || (phase === 'finished' && !reviewing)
      ? HOME_INKS
      : inksFor(mode === 'practice' ? allPrompts.indexOf(prompt) : shown)

  let screen: PlateState = 'home'
  if (phase === 'playing') screen = 'play'
  else if (phase === 'reveal' || reviewing) screen = 'reveal'
  else if (phase === 'finished') screen = 'results'

  const left = mode === 'practice' ? 'Practice' : `${shown + 1} of ${run?.promptIds.length}`
  const colours = { '--ink-a': inks.a, '--ink-b': inks.b, '--mix': inks.mix } as CSSProperties
  const plateName = screen === 'home' || screen === 'results' ? screen : `${reviewing}${prompt!.id}`

  const disputeList = (
    <DisputeList
      count={disputes.length}
      onCopy={() => copyText(disputesText(disputes, (id) => allPrompts.find((p) => p.id === id)))}
      onClear={() => changeDisputes([])}
    />
  )

  return (
    <div className="app" data-screen={screen} style={colours}>
      <div className="visually-hidden" aria-live="polite">
        <span key={message.id}>{message.text}</span>
      </div>
      <Plates inks={inks} state={screen} name={plateName} />

      {screen === 'home' && (
        <Home
          puzzleNumber={puzzle?.number ?? null}
          playedScore={hasPlayed(save, day) ? save.scores[day]! : null}
          streak={streak}
          canSave={canSave}
          takeFocus={leftPractice}
          onPlay={playDaily}
          onPractice={playPractice}
        />
      )}

      {screen === 'play' && run && prompt && (
        <Play
          key={prompt.id}
          prompt={prompt}
          run={run}
          score={runScore(run)}
          left={
            mode === 'practice' ? (
              <button type="button" className="text-button" onClick={leavePractice}>
                Leave practice
              </button>
            ) : (
              left
            )
          }
          onGuess={makeGuess}
          onFinish={finish}
        />
      )}

      {screen === 'reveal' && run && prompt && (
        <Reveal
          key={prompt.id}
          prompt={prompt}
          found={run.found[shown]!}
          rejected={run.rejected[shown]!}
          left={left}
          review={reviewing}
          isDisputed={(text) => isDisputed(disputes, { promptId: prompt.id, guess: text })}
          onDispute={(text) => changeDisputes(toggleDispute(disputes, { promptId: prompt.id, guess: text }))}
          disputeList={disputeList}
        >
          {reviewing ? (
            <button type="button" className="big-button" onClick={() => setReview(null)}>
              Back to results
            </button>
          ) : mode === 'practice' ? (
            <>
              <button type="button" className="big-button" onClick={playPractice}>
                Another pair
              </button>
              <button type="button" className="text-button" onClick={leavePractice}>
                Leave practice
              </button>
            </>
          ) : (
            <button type="button" className="big-button" onClick={next}>
              {run.index + 1 < run.promptIds.length ? 'Next pair' : 'See your score'}
            </button>
          )}
        </Reveal>
      )}

      {screen === 'results' && run && save.daily && (
        <Results
          day={save.daily.day}
          number={puzzleFor(save.daily.day)?.number ?? 0}
          run={run}
          streak={streak}
          best={save.streak.best}
          newPuzzle={save.daily.day < day && !hasPlayed(save, day) && puzzle !== null}
          disputeList={disputeList}
          onNewPuzzle={playDaily}
          onReview={setReview}
          onPractice={playPractice}
        />
      )}

      {DebugPanel && (
        <Suspense>
          <DebugPanel />
        </Suspense>
      )}
    </div>
  )
}
