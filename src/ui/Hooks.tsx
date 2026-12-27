import { CASTS_PER_PROMPT } from '../game/config'
import { plural } from './words'

/** Casts left this round. A used hook fades. */
export function Hooks({ used }: { used: number }) {
  return (
    <span className="hooks" role="img" aria-label={`${plural(CASTS_PER_PROMPT - used, 'cast')} left`}>
      {Array.from({ length: CASTS_PER_PROMPT }, (_, i) => (
        <svg key={i} viewBox="0 0 16 24" data-used={i < used}>
          <circle cx="11" cy="3" r="2" />
          <path d="M11 5v11a4.500 4.500 0 0 1-9 0v-4l3 3" />
        </svg>
      ))}
    </span>
  )
}
