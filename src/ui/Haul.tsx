import { ZONES } from '../game/config'
import { zoneOf } from '../game/scoring'
import type { Answer } from '../game/types'

const TOP = 34
const BAND = 46
const LEFT = 118
const STEP = 76

/** The day as five fishing lines, each let down as far as its catch. The list beside it says the same in words. */
export function Haul({ catches }: { catches: (Answer | null)[] }) {
  return (
    <svg className="haul" viewBox={`0 0 500 ${TOP + BAND * ZONES.length}`} aria-hidden="true">
      {ZONES.map((zone, i) => (
        <g key={zone.name}>
          <rect className={`haul-zone haul-zone-${i + 1}`} x="0" y={TOP + BAND * i} width="500" height={BAND + 1} />
          <text className="haul-name" data-deep={i > 1} x="12" y={TOP + BAND * i + 29}>
            {zone.name}
          </text>
        </g>
      ))}
      <path className="haul-surface" d={`M0 ${TOP}${'q12.500-9 25 0t25 0'.repeat(10)}V${TOP + 4}H0Z`} />
      {catches.map((answer, i) => {
        const x = LEFT + STEP * (i + 0.5)
        const end = answer ? TOP + BAND * (answer.depth - 0.5) : TOP + 14
        return (
          <g key={i} data-deep={answer !== null && answer.depth > 2}>
            <text className="haul-round" x={x} y="18">
              {i + 1}
            </text>
            <path className="haul-line" d={`M${x} 24V${end}`} />
            {answer ? (
              <text className="haul-catch" x={x} y={end + 9}>
                {zoneOf(answer).emoji}
              </text>
            ) : (
              <path className="haul-line" d={`M${x} ${end}v4a5 5 0 0 1-10 0`} />
            )}
          </g>
        )
      })}
    </svg>
  )
}
