/** Sends a finished day to the score server and brings back how it compares. */
import { useCallback, useEffect, useState } from 'react'
import type { Standing } from '../game/standing'
import type { Day } from '../game/types'

/** Unset until the server is running somewhere, and then the comparison is simply not shown. */
const SERVER: string | undefined = import.meta.env.VITE_SCORES_URL
const PLAYER_KEY = 'twona-player'
const GIVE_UP_MS = 8000

function newId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5')
}

let player: string | null = null
function playerId(): string {
  if (player) return player
  try {
    player = localStorage.getItem(PLAYER_KEY)
    if (!player) localStorage.setItem(PLAYER_KEY, (player = newId()))
  } catch {
    player ??= newId()
  }
  return player
}

async function send(day: Day, found: string[][]): Promise<Standing> {
  const stop = new AbortController()
  const timer = setTimeout(() => stop.abort(), GIVE_UP_MS)
  try {
    const response = await fetch(`${SERVER}/api/results`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ day, player: playerId(), found }),
      signal: stop.signal,
    })
    if (!response.ok) throw new Error(`Score server said ${response.status}`)
    return (await response.json()) as Standing
  } finally {
    clearTimeout(timer)
  }
}

export type StandingState = Standing | 'off' | 'loading' | 'failed'

export function useStanding(day: Day, found: string[][]): { standing: StandingState; retry: () => void } {
  const [standing, setStanding] = useState<StandingState>(SERVER ? 'loading' : 'off')
  const [tries, setTries] = useState(0)
  const answers = JSON.stringify(found)
  useEffect(() => {
    if (!SERVER) return
    let current = true
    setStanding('loading')
    send(day, JSON.parse(answers) as string[][]).then(
      (result) => current && setStanding(result),
      () => current && setStanding('failed'),
    )
    return () => {
      current = false
    }
  }, [day, answers, tries])
  return { standing, retry: useCallback(() => setTries((n) => n + 1), []) }
}
