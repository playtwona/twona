import { useEffect } from 'react'

/** Keep the play screen inside the part of the page the on-screen keyboard leaves visible. */
export function useViewport(): void {
  useEffect(() => {
    const view = window.visualViewport
    if (!view) return
    const update = () => {
      if (view.scale > 1.01) return // pinch-zoomed: leave the layout alone
      const root = document.documentElement.style
      root.setProperty('--vvh', `${view.height}px`)
      document.documentElement.toggleAttribute('data-compact', view.height < 480)
      root.setProperty('--vvt', `${view.offsetTop}px`)
    }
    update()
    view.addEventListener('resize', update)
    view.addEventListener('scroll', update)
    return () => {
      view.removeEventListener('resize', update)
      view.removeEventListener('scroll', update)
    }
  }, [])
}
