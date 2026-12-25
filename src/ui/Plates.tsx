import type { CSSProperties } from 'react'
import type { Inks } from './inks'

export type PlateState = 'home' | 'play' | 'reveal' | 'results'

/**
 * The two printed plates behind everything. Changing `state` slides them;
 * changing `name` swaps in a fresh pair.
 */
export function Plates({ inks, state, name }: { inks: Inks; state: PlateState; name: string }) {
  const style = { '--ink-a': inks.a, '--ink-b': inks.b } as CSSProperties
  return (
    <div className="plates" data-state={state} style={style} aria-hidden="true">
      <div key={name} className="plates-pair">
        <div className="plate plate-a" />
        <div className="plate plate-b" />
      </div>
    </div>
  )
}
