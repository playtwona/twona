import { afterEach, describe, expect, it } from 'vitest'
import { FIRST_DAY } from '../src/game/config'
import { schedule } from '../src/game/content'
import { daysBetween, localDay, msUntilNextDay } from '../src/game/days'
import { puzzleFor } from '../src/game/puzzles'

const originalZone = process.env.TZ
const HOUR = 3_600_000
function useZone(zone: string) {
  process.env.TZ = zone
  // Guard: if the zone did not take effect these tests would prove nothing.
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(zone)
}
afterEach(() => {
  if (originalZone === undefined) delete process.env.TZ
  else process.env.TZ = originalZone
})

describe('localDay', () => {
  it('uses the player’s own calendar', () => {
    const instant = new Date('2026-12-26T03:00:00Z')
    useZone('America/Los_Angeles')
    expect(localDay(instant)).toBe('2026-12-25')
    useZone('Asia/Tokyo')
    expect(localDay(instant)).toBe('2026-12-26')
  })

  it('rolls over at local midnight', () => {
    useZone('America/New_York')
    expect(localDay(new Date(2026, 11, 31, 23, 59, 59))).toBe('2026-12-31')
    expect(localDay(new Date(2027, 0, 1, 0, 0, 0))).toBe('2027-01-01')
  })
})

describe('daylight saving', () => {
  it('visits every day once and in order across a whole year', () => {
    for (const zone of ['America/New_York', 'Europe/London', 'Australia/Lord_Howe']) {
      useZone(zone)
      for (let i = 0; i < 366; i++) {
        const today = localDay(new Date(2027, 0, i + 1, 0, 30))
        const tomorrow = localDay(new Date(2027, 0, i + 2, 23, 30))
        expect(daysBetween(today, tomorrow)).toBe(1)
      }
    }
  })

  it('counts down correctly on 23- and 25-hour days', () => {
    useZone('America/New_York')
    expect(msUntilNextDay(new Date(2027, 2, 14, 0, 0))).toBe(23 * HOUR)
    expect(msUntilNextDay(new Date(2027, 10, 7, 0, 0))).toBe(25 * HOUR)
    expect(msUntilNextDay(new Date(2027, 5, 1, 23, 0))).toBe(HOUR)
  })
})

describe('puzzleFor', () => {
  it('starts at 1, advances daily and repeats the schedule', () => {
    expect(puzzleFor(FIRST_DAY)).toEqual({ number: 1, promptIds: schedule.rotation[0] })
    expect(puzzleFor('2026-12-26')).toEqual({ number: 2, promptIds: schedule.rotation[1] })
    const later = localDay(new Date(2026, 11, 25 + schedule.rotation.length))
    expect(puzzleFor(later)).toEqual({ number: schedule.rotation.length + 1, promptIds: schedule.rotation[0] })
  })

  it('can add a puzzle on a date without moving any other day', () => {
    const days = Array.from({ length: 60 }, (_, i) => localDay(new Date(2026, 11, 25 + i)))
    const before = days.map(puzzleFor)
    schedule.dated['2027-01-10'] = ['new']
    try {
      const changed = days.filter((day, i) => puzzleFor(day)!.promptIds !== before[i]!.promptIds)
      expect(changed).toEqual(['2027-01-10'])
      expect(puzzleFor('2027-01-10')).toEqual({ number: 17, promptIds: ['new'] })
    } finally {
      delete schedule.dated['2027-01-10']
    }
  })

  it('has nothing before the first day or for a bad date', () => {
    expect(puzzleFor('2026-12-24')).toBeNull()
    expect(puzzleFor('nonsense')).toBeNull()
  })
})
