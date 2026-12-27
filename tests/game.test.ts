import { describe, expect, it } from 'vitest'
import { getPrompt } from '../src/game/content'
import { openDaily, runScore, updateDaily } from '../src/game/daily'
import { endPrompt, guess, msLeft, newRun, nextPrompt, startPrompt, tick, type Run } from '../src/game/run'
import { bestCatch, missedByZone, promptScore } from '../src/game/scoring'
import { shareText } from '../src/game/share'
import { emptySave, load, save, STORAGE_KEY, type SaveData } from '../src/game/storage'
import { currentStreak, NO_STREAK, recordFinish } from '../src/game/streaks'

const T0 = 1_800_000_000_000
const cars = getPrompt('animal-car')
const playing = () => startPrompt(newRun(['animal-car', 'food-money']), T0)

function memoryStore(initial?: string) {
  const data = new Map<string, string>(initial === undefined ? [] : [[STORAGE_KEY, initial]])
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
}

describe('timer', () => {
  it('runs from a stored deadline', () => {
    const run = playing()
    expect(msLeft(run, T0)).toBe(30_000)
    expect(msLeft(run, T0 + 12_000)).toBe(18_000)
    expect(tick(run, T0 + 29_999).phase).toBe('playing')
    expect(tick(run, T0 + 30_000).phase).toBe('reveal')
  })

  it('cannot be restarted, or extended by moving the clock back', () => {
    const run = playing()
    expect(startPrompt(run, T0 + 20_000)).toBe(run)
    const moved = T0 - 3_600_000
    expect(msLeft(run, moved)).toBe(30_000)
    const rebased = tick(run, moved)
    expect(msLeft(rebased, moved + 10_000)).toBe(20_000)
    expect(tick(rebased, moved + 30_000).phase).toBe('reveal')
  })

  it('refuses a guess that arrives late', () => {
    const late = guess(playing(), cars, 'jaguar', T0 + 30_000)
    expect(late.result).toBeNull()
    expect(late.run.phase).toBe('reveal')
    expect(late.run.found[0]).toEqual([])
  })
})

describe('playing', () => {
  it('scores only the deepest catch and charges nothing for misses', () => {
    let run = playing()
    const kinds = ['fox', 'toaster', 'Fox', 'jaguar'].map((text) => {
      const next = guess(run, cars, text, T0 + 1)
      run = next.run
      return next.result?.kind
    })
    expect(kinds).toEqual(['hit', 'miss', 'repeat', 'hit'])
    expect(bestCatch(cars, run.found[0]!)?.text).toBe('Fox')
    expect(promptScore(cars, run.found[0]!)).toBe(75)
    expect(promptScore(cars, [])).toBe(0)
  })

  it('ends the prompt on the last cast', () => {
    let run = playing()
    for (const text of ['jaguar', 'fox']) run = guess(run, cars, text, T0 + 1).run
    expect(run.phase).toBe('playing')
    run = guess(run, cars, 'panda', T0 + 2).run
    expect(run).toMatchObject({ phase: 'reveal', deadline: null, found: [['Jaguar', 'Fox', 'Panda'], []] })
    expect(guess(run, cars, 'cobra', T0 + 3).result).toBeNull()
  })

  it('moves through every phase, with "I’m done" ending early', () => {
    let run = endPrompt(playing())
    expect(run).toMatchObject({ phase: 'reveal', deadline: null })
    run = nextPrompt(run)
    expect(run).toMatchObject({ phase: 'ready', index: 1 })
    run = nextPrompt(endPrompt(startPrompt(run, T0)))
    expect(run.phase).toBe('finished')
    expect(nextPrompt(run)).toBe(run)
  })

  it('reveals what got away, deepest first', () => {
    const missed = missedByZone(cars, ['Jaguar', 'Mustang', 'Panda'])
    expect(missed.map(({ zone }) => zone.name)).toEqual(['Twona', 'The deep', 'Open sea', 'Reef'])
    const texts = missed.flatMap(({ answers }) => answers.map((a) => a.text))
    expect(texts).toHaveLength(cars.answers.length - 3)
    expect(texts).not.toContain('Panda')
  })
})

describe('streaks', () => {
  const play = (...days: string[]) => days.reduce(recordFinish, NO_STREAK)

  it('grows on consecutive days, including across a clock change', () => {
    expect(play('2027-03-13', '2027-03-14', '2027-03-15')).toMatchObject({ current: 3, best: 3 })
  })

  it('resets after a missed day but keeps the best', () => {
    const streak = play('2027-01-01', '2027-01-02')
    expect(currentStreak(streak, '2027-01-03')).toBe(2)
    expect(currentStreak(streak, '2027-01-04')).toBe(0)
    expect(recordFinish(streak, '2027-01-04')).toMatchObject({ current: 1, best: 2 })
  })

  it('ignores a repeat of the same day and an earlier day', () => {
    const streak = play('2027-01-01', '2027-01-02')
    expect(recordFinish(streak, '2027-01-02')).toBe(streak)
    expect(recordFinish(streak, '2027-01-01')).toBe(streak)
    expect(currentStreak(streak, '2027-01-01')).toBe(2)
  })
})

describe('daily game', () => {
  const day = '2026-12-25'
  const reload = (data: SaveData) => {
    const store = memoryStore()
    save(store, data)
    return load(store)
  }
  const finish = (run: Run): Run => {
    while (run.phase !== 'finished') run = nextPrompt(endPrompt(startPrompt(run, T0)))
    return run
  }

  it('resumes after a refresh without adding time or losing answers', () => {
    let data = openDaily(emptySave(), day, T0)
    let run = startPrompt(data.daily!.run, T0)
    run = guess(run, getPrompt(run.promptIds[0]!), 'jaguar', T0 + 5_000).run
    data = openDaily(reload(updateDaily(data, run)), day, T0 + 10_000)
    expect(data.daily!.run.found[0]).toEqual(['Jaguar'])
    expect(msLeft(data.daily!.run, T0 + 10_000)).toBe(20_000)
    expect(openDaily(data, day, T0 + 60_000).daily!.run.phase).toBe('reveal')
  })

  it('counts a finished day once and will not replay it', () => {
    const opened = openDaily(emptySave(), day, T0)
    const once = updateDaily(opened, finish(opened.daily!.run))
    expect(once.scores).toEqual({ [day]: 0 })
    expect(once.streak).toEqual({ current: 1, best: 1, lastDay: day })
    expect(updateDaily(once, once.daily!.run).streak).toEqual(once.streak)
    expect(openDaily(once, day, T0).daily!.run.phase).toBe('finished')

    const tomorrow = openDaily(once, '2026-12-26', T0)
    expect(tomorrow.daily!.run.phase).toBe('ready')
    expect(openDaily(tomorrow, day, T0)).toEqual(tomorrow)
  })

  it('counts the day when the page is closed on the last reveal, or during the last prompt', () => {
    const opened = openDaily(emptySave(), day, T0)
    let run = opened.daily!.run
    while (run.index < 4) run = nextPrompt(endPrompt(startPrompt(run, T0)))
    const lastPrompt = startPrompt(run, T0)

    const onReveal = updateDaily(opened, endPrompt(lastPrompt))
    expect(onReveal.streak.current).toBe(1)
    expect(updateDaily(onReveal, nextPrompt(onReveal.daily!.run)).streak.current).toBe(1)

    const closedEarly = reload(updateDaily(opened, lastPrompt))
    expect(closedEarly.streak.current).toBe(0)
    const nextDay = openDaily(closedEarly, '2026-12-26', T0 + 86_400_000)
    expect(nextDay.scores).toEqual({ [day]: 0 })
    expect(nextDay.streak).toEqual({ current: 1, best: 1, lastDay: day })
    expect(nextDay.daily).toMatchObject({ day: '2026-12-26', run: { phase: 'ready' } })
  })

  it('drops an unfinished game when the day changes', () => {
    const opened = openDaily(emptySave(), day, T0)
    const next = openDaily(updateDaily(opened, startPrompt(opened.daily!.run, T0)), '2026-12-26', T0)
    expect(next.daily).toMatchObject({ day: '2026-12-26', run: { index: 0, phase: 'ready' } })
    expect(next.streak.current).toBe(0)
  })

  it('credits a game finished after midnight to the day it began', () => {
    const opened = openDaily(emptySave(), day, T0)
    expect(updateDaily(opened, finish(opened.daily!.run)).streak.lastDay).toBe(day)
  })
})

describe('storage', () => {
  it.each([undefined, 'not json', 'null', '{"version":99}', '{"version":1}'])('starts fresh from %s', (raw) => {
    expect(load(memoryStore(raw))).toEqual(emptySave())
  })

  it('keeps scores and streak when only the game in progress is unusable', () => {
    const good: SaveData = {
      ...openDaily(emptySave(), '2026-12-26', T0),
      scores: { '2026-12-25': 12 },
      streak: { current: 1, best: 1, lastDay: '2026-12-25' },
    }
    const run = good.daily!.run
    expect(load(memoryStore(JSON.stringify(good)))).toEqual(good)
    const badRuns = [
      undefined,
      { ...run, promptIds: ['removed-prompt', ...run.promptIds.slice(1)] },
      { ...run, index: 5 },
      { ...run, phase: 'playing' },
      { ...run, found: [[]] },
    ]
    for (const bad of badRuns) {
      const raw = JSON.stringify({ ...good, daily: { day: '2026-12-26', run: bad } })
      expect(load(memoryStore(raw))).toEqual({ ...good, daily: null })
    }
    const badStreak = JSON.stringify({ ...good, streak: { current: 'x' } })
    expect(load(memoryStore(badStreak))).toEqual(emptySave())
  })

  it('survives a browser that blocks storage', () => {
    const blocked = {
      getItem: () => { throw new Error('blocked') },
      setItem: () => { throw new Error('blocked') },
    }
    expect(load(blocked)).toEqual(emptySave())
    expect(save(blocked, emptySave())).toBe(false)
  })
})

describe('share text', () => {
  const run = openDaily(emptySave(), '2026-12-25', T0).daily!.run
  const prompts = run.promptIds.map(getPrompt)

  it('shows number, score and one emoji per prompt', () => {
    expect(shareText(1, prompts, [['Jaguar', 'Panda'], ['Bread'], [], [], []])).toBe('Twona #1\n110/500\n🐟🦐🥾🥾🥾')
    expect(runScore({ ...run, found: [['Jaguar', 'Panda'], ['Bread'], [], [], []] })).toBe(110)
  })

  it('never contains an answer', () => {
    const found = prompts.map((p) => p.answers.map((a) => a.text))
    const text = shareText(1, prompts, found).toLowerCase()
    for (const answer of found.flat()) expect(text).not.toContain(answer.toLowerCase())
  })
})
