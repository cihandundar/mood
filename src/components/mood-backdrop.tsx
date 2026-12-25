'use client'

import { useEffect, useRef } from 'react'
import { getMood } from '@/lib/hooks/useMood'

// Pixels per second (negative rises), sideways drift, streaks instead of points.
const WEATHER: Record<string, { velocity: number; sway: number; count: number; rain?: boolean; flicker?: boolean }> = {
  happy: { velocity: -16, sway: 26, count: 60 },
  excited: { velocity: -70, sway: 20, count: 80 },
  calm: { velocity: -7, sway: 34, count: 46 },
  sad: { velocity: 760, sway: 0, count: 120, rain: true },
  angry: { velocity: -120, sway: 22, count: 90, flicker: true },
  stressed: { velocity: -26, sway: 60, count: 80, flicker: true },
  tired: { velocity: 7, sway: 24, count: 36 },
  neutral: { velocity: -5, sway: 12, count: 36 },
}

// Dark, mood-colored light with particles at different depths. Reads --mood from its parent.
export function MoodBackdrop({ type }: { type: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const weather = WEATHER[type] ?? WEATHER.neutral
    const { accent } = getMood(type)
    let width = 0
    let height = 0
    const resize = () => {
      width = canvas.width = canvas.clientWidth
      height = canvas.height = canvas.clientHeight
    }
    resize()
    addEventListener('resize', resize)
    const parallax = { x: 0, y: 0, toX: 0, toY: 0 }
    const onMove = (e: PointerEvent) => {
      parallax.toX = e.clientX / innerWidth - 0.5
      parallax.toY = e.clientY / innerHeight - 0.5
    }
    addEventListener('pointermove', onMove, { passive: true })

    const count = Math.round(weather.count * Math.min(1, Math.max(0.45, width / 1300)))
    const particles = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random() * height,
      depth: Math.random() ** 2, // 0 far, 1 near
      phase: Math.random() * Math.PI * 2,
    }))

    let frame = 0
    let last = performance.now()
    const start = last
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      const time = now / 1000
      last = now
      parallax.x += (parallax.toX - parallax.x) * 0.05
      parallax.y += (parallax.toY - parallax.y) * 0.05
      const fade = Math.min(1, (now - start) / 900)
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = ctx.strokeStyle = accent
      for (const p of particles) {
        p.y += weather.velocity * (0.35 + p.depth) * dt
        if (p.y > height + 40) p.y = -40
        if (p.y < -40) p.y = height + 40
        const x = p.x * width + Math.sin(time * 0.5 + p.phase) * weather.sway - parallax.x * p.depth * 90
        const y = p.y - parallax.y * p.depth * 60
        const flicker = weather.flicker ? 0.6 + 0.4 * Math.sin(time * 8 + p.phase) : 1
        ctx.beginPath()
        if (weather.rain) {
          ctx.globalAlpha = (0.12 + p.depth * 0.3) * fade
          ctx.lineWidth = 0.8 + p.depth
          ctx.moveTo(x, y)
          ctx.lineTo(x - 2, y + 14 + p.depth * 34)
          ctx.stroke()
        } else {
          // Near particles are larger and out of focus.
          ctx.globalAlpha = (0.65 - p.depth * 0.5) * flicker * fade
          ctx.arc(x, y, 1 + p.depth * 9, 0, Math.PI * 2)
          ctx.fill()
        }
      }
      frame = requestAnimationFrame(tick) // paused by the browser in hidden tabs
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
    }
  }, [type])

  return (
    <div className="mood-backdrop fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <span className="mood-blob mood-blob-1" />
      <span className="mood-blob mood-blob-2" />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  )
}
