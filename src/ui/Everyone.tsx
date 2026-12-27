import type { CSSProperties } from 'react'
import { PROMPTS_PER_DAY, TOP_POINTS } from '../game/config'
import { averageScore, percentBeaten, type Standing } from '../game/standing'
import type { StandingState } from './standing'

const BARS = 10
const WIDTH = (PROMPTS_PER_DAY * TOP_POINTS) / BARS
const barOf = (score: number) => Math.min(BARS - 1, Math.floor(score / WIDTH))

function Chart({ standing }: { standing: Standing }) {
  const bars = Array.from({ length: BARS }, () => 0)
  for (const { score, players } of standing.scores) bars[barOf(score)]! += players
  const most = Math.max(...bars)
  return (
    <div className="crowd" aria-hidden="true">
      {bars.map((players, i) => (
        <div key={i} className="crowd-bar" data-mine={i === barOf(standing.score)}>
          <i style={{ '--tall': players / most } as CSSProperties} />
          <span>{i * WIDTH}</span>
        </div>
      ))}
    </div>
  )
}

/** Today's score next to everyone else's. */
export function Everyone({ standing, onRetry }: { standing: StandingState; onRetry: () => void }) {
  if (standing === 'off') return null
  return (
    <section className="everyone">
      <h2>You and everyone else</h2>
      {standing === 'loading' ? (
        <p>Counting today’s catches…</p>
      ) : standing === 'failed' ? (
        <>
          <p>We couldn’t reach the scoreboard. Your score is safe on this device.</p>
          <button type="button" className="text-button" onClick={onRetry}>
            Try again
          </button>
        </>
      ) : percentBeaten(standing) === null ? (
        <p>You’re the first one in. Come back later to see how others did.</p>
      ) : (
        <>
          <p>
            {standing.players.toLocaleString('en-US')} people have finished this one. The average score is{' '}
            {averageScore(standing)}.
          </p>
          <Chart standing={standing} />
        </>
      )}
    </section>
  )
}
