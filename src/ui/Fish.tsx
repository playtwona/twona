/** The mascot, drawn plainly enough to read at any size. Swims to the right. */
export function Fish({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 120 64" aria-hidden="true">
      <g stroke="#06153a" strokeWidth="5" strokeLinejoin="round">
        <path d="M26 32 6 10c10 0 20 5 27 14zM26 32 6 56c10-1 20-7 27-16z" fill="#1d7fd8" />
        <path d="M54 14 62 3c7 1 12 5 15 11z" fill="#1d7fd8" />
        <path d="M22 32C40 12 78 6 112 24L98 33l12 5C80 60 42 54 22 32Z" fill="#fffaf0" />
        <path d="M22 32C40 12 78 6 112 24l-9 6C76 22 46 24 22 32Z" fill="#1d7fd8" />
      </g>
      <path d="M36 36c14 11 34 14 50 9" fill="none" stroke="#ffcb3d" strokeWidth="5" strokeLinecap="round" />
      <circle cx="86" cy="26" r="7" fill="#fffaf0" stroke="#06153a" strokeWidth="3" />
      <circle cx="87" cy="26" r="3" fill="#06153a" />
    </svg>
  )
}
