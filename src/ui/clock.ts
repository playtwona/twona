import { useEffect, useState } from 'react'
import { localDay } from '../game/days'
import type { Day } from '../game/types'

const DEBUG_KEY = 'double-duty-debug-day'

/** Development only: pretend it is another day. Always null in a real build. */
export const debugDay = (): Day | null => (import.meta.env.DEV ? sessionStorage.getItem(DEBUG_KEY) : null)

export function setDebugDay(day: Day): void {
  if (day) sessionStorage.setItem(DEBUG_KEY, day)
  else sessionStorage.removeItem(DEBUG_KEY)
}

export const today = (): Day => debugDay() ?? localDay(new Date())

/** The current time, refreshed on an interval and whenever the tab comes back. */
export function useNow(everyMs: number): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const update = () => setNow(Date.now())
    const timer = setInterval(update, everyMs)
    document.addEventListener('visibilitychange', update)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', update)
    }
  }, [everyMs])
  return now
}
