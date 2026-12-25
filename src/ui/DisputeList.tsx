import { useState } from 'react'
import { plural } from './words'

interface Props {
  count: number
  onCopy: () => Promise<boolean>
  onClear: () => void
}

/** A way to get the "this should count" guesses off the device. */
export function DisputeList({ count, onCopy, onClear }: Props) {
  const [note, setNote] = useState('')
  return (
    <>
      {count > 0 && (
        <button
          type="button"
          className="text-button"
          onClick={async () => setNote((await onCopy()) ? 'Copied.' : 'Your browser blocked copying.')}
        >
          Copy the {plural(count, 'guess', 'guesses')} you said should count
        </button>
      )}
      {count > 0 && note === 'Copied.' && (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            onClear()
            setNote('')
          }}
        >
          Clear them
        </button>
      )}
      <span role="status">{note}</span>
    </>
  )
}
