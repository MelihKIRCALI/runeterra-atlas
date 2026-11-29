import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import './PoroInvasion.css'

const storageKey = 'runeterra-atlas-poro-invasion'

function Poro() {
  return (
    <span className="poro-sprite" aria-hidden="true">
      <span className="poro-shadow" />
      <span className="poro-foot poro-foot--left" />
      <span className="poro-foot poro-foot--right" />
      <span className="poro-fleece">
        <span className="poro-horn poro-horn--left" />
        <span className="poro-horn poro-horn--right" />
        <span className="poro-fringe" />
        <span className="poro-eyes" />
        <span className="poro-mouth" />
        <span className="poro-scarf" />
      </span>
    </span>
  )
}

export function PoroInvasion() {
  const [found, setFound] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'found'
    } catch {
      return false
    }
  })
  const [duration, setDuration] = useState(0)

  useEffect(() => {
    if (!duration) return
    const timer = window.setTimeout(() => setDuration(0), duration)
    return () => window.clearTimeout(timer)
  }, [duration])

  function releasePoros() {
    if (found) return
    setFound(true)
    setDuration(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 1800 : 6500)
    try {
      localStorage.setItem(storageKey, 'found')
    } catch {
      // The surprise can still play when storage is unavailable.
    }
  }

  return (
    <>
      {!found && (
        <button type="button" className="poro-peek" aria-label="Investigate the little shape in the snow" onClick={releasePoros}>
          <Poro />
        </button>
      )}
      <span role="status" className="sr-only">{duration > 0 ? 'Three little poros escaped from the snow!' : ''}</span>
      {duration > 0 && createPortal(
        <div className="poro-parade" aria-hidden="true" style={{ '--poro-duration': `${duration}ms` }}>
          {['lookout', 'scout', 'hopper'].map((part) => (
            <div className={`poro-runner poro-runner--${part}`} key={part}>
              <Poro />
            </div>
          ))}
        </div>,
        document.body,
      )}
    </>
  )
}
