import { useEffect, useRef } from 'react'

const width = 300
const height = 196
const originX = 128
const originY = 91
const fullCircle = Math.PI * 2

const clamp = (value) => Math.max(0, Math.min(1, value))
const easeOut = (value) => 1 - (1 - value) ** 3

function glow(ctx, x, y, radius, strength, color) {
  if (radius <= 0 || strength <= 0) return
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
  gradient.addColorStop(0, '#ffffff')
  gradient.addColorStop(0.22, color)
  gradient.addColorStop(1, '#00000000')
  ctx.globalAlpha = clamp(strength)
  ctx.fillStyle = gradient
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2)
}

function streak(ctx, x, y, angle, length, thickness, strength, color) {
  const dx = Math.cos(angle) * length
  const dy = Math.sin(angle) * length
  const gradient = ctx.createLinearGradient(x - dx, y - dy, x, y)
  gradient.addColorStop(0, '#00000000')
  gradient.addColorStop(0.74, color)
  gradient.addColorStop(1, '#fff4ff')
  ctx.globalAlpha = clamp(strength)
  ctx.strokeStyle = gradient
  ctx.lineWidth = thickness
  ctx.beginPath()
  ctx.moveTo(x - dx, y - dy)
  ctx.lineTo(x, y)
  ctx.stroke()
}

function sparks(ctx, x, y, t, color, spread = 50) {
  const fade = (1 - t) ** 2
  for (let index = 0; index < 13; index += 1) {
    const angle = index * 2.4
    const radius = (0.45 + (index % 5) * 0.13) * spread * easeOut(t)
    streak(ctx, x + Math.cos(angle) * radius, y + Math.sin(angle) * radius * 0.65, angle, 5 + (index % 5), 1.3, fade, color)
  }
}

function projectiles(ctx, t, color, effect) {
  const fan = effect === 'volley'
  const angles = effect === 'burst' ? [-2.5, -1.7, -0.95, -0.4, 0.17, 0.64]
    : fan ? [-0.48, -0.24, 0, 0.24, 0.48] : [0]
  const isOrb = effect === 'orb'

  glow(ctx, originX + 14, originY, 26, (1 - clamp(t * 3.9)) * 0.8, color)
  angles.forEach((angle, index) => {
    const flight = (t - 0.13 - (fan ? 0 : index * 0.035)) / 0.75
    if (flight <= 0 || flight >= 1) return
    const distance = isOrb ? 118 * Math.sin(flight * Math.PI) : (fan ? 144 : 118) * easeOut(flight)
    const x = originX + 13 + Math.cos(angle) * distance
    const y = originY + Math.sin(angle) * distance
    const fade = 1 - flight ** 3
    const direction = isOrb && flight > 0.5 ? Math.PI : angle
    const heavy = angles.length === 1

    streak(ctx, x, y, direction, heavy ? 64 : 31, heavy ? 6 : 2.1, fade, color)
    glow(ctx, x, y, heavy ? 23 : 12, fade * 0.85, color)
    if (fan) {
      streak(ctx, x, y, angle - 0.55, 10, 1.8, fade, color)
      streak(ctx, x, y, angle + 0.55, 10, 1.8, fade, color)
    }
  })
  sparks(ctx, originX + 14, originY, t, color)
}

function rings(ctx, t, color, effect) {
  const field = effect === 'field'
  const x = originX + (field ? 43 : 0)
  const y = originY + (field ? 37 : 6)
  for (let index = 0; index < 3; index += 1) {
    const wave = clamp((t - index * 0.12) / 0.82)
    if (!wave || wave === 1) continue
    const radius = 12 + 45 * easeOut(wave)
    ctx.globalAlpha = (1 - wave) * (1 - index * 0.14)
    ctx.strokeStyle = index === 0 ? '#fff6ff' : color
    ctx.lineWidth = 1 + (1 - wave) * 3.5
    ctx.beginPath()
    ctx.ellipse(x, y, radius, radius * (field ? 0.34 : 0.82), 0, 0, fullCircle)
    ctx.stroke()
  }
  glow(ctx, x, y, 43, (1 - t) * 0.52, color)
  sparks(ctx, x, y, t, color, 65)
}

function sweep(ctx, t, color) {
  if (t < 0.18) {
    glow(ctx, originX - 23, originY - 9, 18, t * 3.5, color)
    return
  }
  const swing = clamp((t - 0.18) / 0.62)
  const angle = -2 + swing * 4.4
  for (let index = 0; index < 4; index += 1) {
    ctx.globalAlpha = (1 - swing) * (1 - index * 0.17)
    ctx.strokeStyle = index ? color : '#fff6ff'
    ctx.lineWidth = 2 + index * 2.5
    ctx.beginPath()
    ctx.ellipse(originX + 2, originY + 11, 45 + index * 5, 28 + index * 3, -0.22, angle - 1.2 - index * 0.18, angle)
    ctx.stroke()
  }
  sparks(ctx, originX + 38, originY + 10, swing, color)
}

function hook(ctx, t, color) {
  const reach = Math.sin(Math.PI * clamp((t - 0.1) / 0.77))
  const length = reach * 119
  const fade = clamp(reach * 2)
  for (let x = 13; x < length; x += 9) {
    ctx.globalAlpha = fade
    ctx.strokeStyle = x % 2 ? color : '#eefcff'
    ctx.lineWidth = 1.5
    ctx.beginPath()
    ctx.ellipse(originX + x, originY + Math.sin(x / 20) * 3, 5, 2.4, 0.17, 0, fullCircle)
    ctx.stroke()
  }
  glow(ctx, originX + length, originY, 18, fade, color)
  sparks(ctx, originX + length, originY, t, color, 24)
}

function dash(ctx, t, color) {
  const surge = Math.sin(Math.PI * t)
  glow(ctx, originX, originY + 9, 37, surge * 0.55, color)
  for (let index = 0; index < 8; index += 1) {
    streak(ctx, originX + 14 - (index % 3) * 15, originY - 14 + index * 6, (index - 3.5) * 0.035, 38 + (index % 4) * 12 + t * 29, 1.5, surge * 0.75, color)
  }
  sparks(ctx, originX - 21, originY + 16, t, color)
}

const renderers = {
  aura: rings,
  field: rings,
  sweep,
  hook,
  dash,
}

export function CompanionEffects({ effect, duration, tint }) {
  const ref = useRef(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const scale = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = width * scale
    canvas.height = height * scale
    ctx.scale(scale, scale)
    ctx.lineCap = 'round'
    ctx.globalCompositeOperation = 'lighter'

    const color = tint ?? (getComputedStyle(canvas).getPropertyValue('--region-accent').trim() || '#d5b1ff')
    const render = renderers[effect] ?? projectiles
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frameId
    let start

    function draw(now) {
      start ??= now
      const progress = reducedMotion ? 0.38 : clamp((now - start) / duration)
      ctx.clearRect(0, 0, width, height)
      if (progress >= 1) return
      render(ctx, progress, color, effect)
      if (!reducedMotion) frameId = window.requestAnimationFrame(draw)
    }

    frameId = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(frameId)
  }, [effect, duration, tint])

  return <canvas ref={ref} className="companion-effects" aria-hidden="true" />
}
