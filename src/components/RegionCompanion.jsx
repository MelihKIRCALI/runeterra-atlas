import { useEffect, useRef, useState } from 'react'
import { createCompanionAudio, playCompanionSound, setCompanionVolume } from '../services/companionAudio.js'
import { CompanionEffects } from './CompanionEffects.jsx'
import './RegionCompanion.css'

const castDurations = { q: 900, w: 1000, e: 1100 }

const soundPreferenceKey = 'runeterra-companion-sound'

export function RegionCompanion({ champion }) {
  const { id, name, skills } = champion
  const [cast, setCast] = useState(null)
  const [nextAbility, setNextAbility] = useState('q')
  const [announcement, setAnnouncement] = useState('')
  const [paused, setPaused] = useState(false)
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return (localStorage.getItem(soundPreferenceKey) ?? localStorage.getItem('runeterra-kaisa-sound')) !== 'off'
    } catch {
      return true
    }
  })
  const audioRef = useRef(null)
  const patrolRef = useRef(null)
  const facingRef = useRef(null)
  const spriteRef = useRef(null)
  const [spellName, effect, tint] = cast ? skills[cast] : []
  const sprite = `/companions/${id}-chibi.png`

  useEffect(() => {
    if (paused) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const timer = window.setInterval(() => {
      if (!reducedMotion.matches) setCast((current) => current ?? 'e')
    }, 8000)

    return () => window.clearInterval(timer)
  }, [paused])

  useEffect(() => {
    if (!cast) return

    const timer = window.setTimeout(() => setCast(null), castDurations[cast])
    return () => window.clearTimeout(timer)
  }, [cast])

  useEffect(() => {
    const audio = audioRef.current
    if (cast === 'e' && soundEnabled && audio?.context.state === 'running') {
      void playCompanionSound(audio, id, 'e')
    }
  }, [cast, id, soundEnabled])

  useEffect(() => () => {
    const audio = audioRef.current
    audioRef.current = null
    if (audio) void audio.context.close().catch(() => {})
  }, [])

  useEffect(() => {
    const speed = effect === 'dash' ? 2.35 : effect ? 0 : 1
    for (const node of [patrolRef.current, facingRef.current, spriteRef.current]) {
      for (const animation of node.getAnimations({ subtree: node === spriteRef.current })) {
        if (animation.updatePlaybackRate) animation.updatePlaybackRate(speed)
        else animation.playbackRate = speed
      }
    }
  }, [cast, effect])

  function getAudio() {
    const audio = audioRef.current ?? createCompanionAudio()
    audioRef.current = audio
    return audio
  }

  function castNextAbility() {
    if (soundEnabled) {
      const audio = getAudio()
      if (audio) void playCompanionSound(audio, id, nextAbility)
    }
    setCast(nextAbility)
    setAnnouncement(`${name} used ${skills[nextAbility][0]}.`)
    setNextAbility(nextAbility === 'q' ? 'w' : 'q')
  }

  function togglePatrol() {
    if (!paused && cast === 'e') setCast(null)
    setPaused(!paused)
  }

  function toggleSound() {
    const enabled = !soundEnabled
    const audio = enabled ? getAudio() : audioRef.current
    if (audio) {
      setCompanionVolume(audio, enabled)
      if (enabled && audio.context.state !== 'running') void audio.context.resume().catch(() => {})
    }
    setSoundEnabled(enabled)
    try {
      localStorage.setItem(soundPreferenceKey, enabled ? 'on' : 'off')
    } catch {
      // Sound can still be toggled for the current visit.
    }
  }

  return (
    <div className="region-companion" data-paused={paused} data-cast={cast} data-effect={effect} aria-label={`${name} companion`} role="group">
      <div ref={patrolRef} className="companion-patrol">
        <div ref={facingRef} className="companion-facing">
          <button
            type="button"
            className="companion-cast-button"
            aria-label={`${name} · Cast ${nextAbility.toUpperCase()}, ${skills[nextAbility][0]}`}
            onClick={castNextAbility}
          >
            <span className="companion-ground" aria-hidden="true" />
            <span key={cast ?? 'walk'} className="companion-pose" style={{ '--cast-time': `${castDurations[cast] ?? 0}ms` }}>
              <span ref={spriteRef} className="companion-figure">
                <img src={sprite} alt="" draggable={false} className="companion-sprite companion-torso" />
                <img src={sprite} alt="" draggable={false} className="companion-sprite companion-boot companion-boot-back" />
                <img src={sprite} alt="" draggable={false} className="companion-sprite companion-boot companion-boot-front" />
              </span>
            </span>
          </button>
          {cast && (
            <CompanionEffects key={cast} effect={effect} duration={castDurations[cast]} tint={tint} />
          )}
        </div>
        {cast && <span className="companion-ability-tag" aria-hidden="true">{cast.toUpperCase()} · {spellName}</span>}
      </div>
      <div className="companion-controls">
        <button
          type="button"
          className="companion-control companion-pause"
          aria-label={`${paused ? 'Resume' : 'Pause'} ${name}’s movement`}
          onClick={togglePatrol}
        >
          <span className={paused ? 'companion-play-icon' : 'companion-pause-icon'} aria-hidden="true" />
        </button>
        <button
          type="button"
          className="companion-control companion-sound"
          aria-label={`${name} sound effects`}
          aria-pressed={soundEnabled}
          title={`${soundEnabled ? 'Mute' : 'Unmute'} ${name}`}
          onClick={toggleSound}
        >
          <span aria-hidden="true">♪</span>
        </button>
      </div>
      <p role="status" className="sr-only">{announcement}</p>
    </div>
  )
}
