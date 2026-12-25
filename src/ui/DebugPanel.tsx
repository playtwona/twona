import { debugDay, setDebugDay } from './clock'

/** Development builds only. */
export function DebugPanel() {
  return (
    <details className="debug">
      <summary>Debug</summary>
      <label>
        Day{' '}
        <input
          type="date"
          defaultValue={debugDay() ?? ''}
          onChange={(event) => {
            setDebugDay(event.target.value)
            location.reload()
          }}
        />
      </label>
      <button
        type="button"
        onClick={() => {
          localStorage.clear()
          location.reload()
        }}
      >
        Clear saved data
      </button>
    </details>
  )
}
