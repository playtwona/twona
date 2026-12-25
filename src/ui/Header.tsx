import { useState, type ReactNode } from 'react'
import { isMuted, setMuted, sounds } from './sound'

export function Header({ left, children }: { left: ReactNode; children?: ReactNode }) {
  const [quiet, setQuiet] = useState(isMuted)
  const toggle = () => {
    setMuted(!quiet)
    setQuiet(!quiet)
    if (quiet) sounds.repeat()
  }
  return (
    <header className="header">
      <div>{left}</div>
      <div className="header-right">
        {children}
        <button type="button" className="text-button" onClick={toggle}>
          {quiet ? 'Sound off' : 'Sound on'}
        </button>
      </div>
    </header>
  )
}
