'use client'

import { useEffect, useRef } from 'react'
import { getMood } from '@/lib/hooks/useMood'

type Particle = { x: number; y: number; size: number; speed: number; phase: number; spin: number; tint: boolean }
type Painter = {
  count: number
  // Pixels per second; negative values rise.
  velocity: number
  sway: number
  draw: (ctx: CanvasRenderingContext2D, p: Particle, time: number) => void
}

function star(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? size : size * 0.45
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  ctx.fill()
}

function dot(ctx: CanvasRenderingContext2D, size: number) {
  ctx.beginPath()
  ctx.arc(0, 0, size, 0, Math.PI * 2)
  ctx.fill()
}

const PAINTERS: Record<string, Painter> = {
  happy: {
    count: 38, velocity: 45, sway: 30,
    draw: (ctx, p, t) => {
      ctx.rotate(p.phase + t * p.spin)
      ctx.scale(1, Math.cos(t * 2 + p.phase))
      ctx.fillRect(-p.size, -p.size * 0.6, p.size * 2, p.size * 1.2)
    },
  },
  excited: {
    count: 34, velocity: -90, sway: 24,
    draw: (ctx, p, t) => {
      ctx.rotate(t * p.spin * 1.5)
      star(ctx, p.size * (1.3 + 0.4 * Math.sin(t * 5 + p.phase)))
    },
  },
  calm: {
    count: 26, velocity: -22, sway: 40,
    draw: (ctx, p) => {
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(0, 0, p.size * 2.4, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.arc(0, 0, p.size * 1.5, -2.6, -1.8)
      ctx.stroke()
    },
  },
  sad: {
    count: 90, velocity: 620, sway: 0,
    draw: (ctx, p) => {
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.lineTo(-2, p.size * 4)
      ctx.stroke()
    },
  },
  angry: {
    count: 55, velocity: -170, sway: 18,
    draw: (ctx, p, t) => {
      ctx.globalAlpha *= 0.55 + 0.45 * Math.sin(t * 9 + p.phase)
      dot(ctx, p.size * 0.7)
    },
  },
  stressed: {
    count: 30, velocity: -14, sway: 6,
    draw: (ctx, p, t) => {
      ctx.translate(Math.sin(t * 31 + p.phase) * 2.5, Math.cos(t * 27 + p.phase) * 2.5)
      ctx.rotate(p.phase)
      ctx.lineWidth = 3
      ctx.beginPath()
      for (let i = 0; i < 5; i++) ctx.lineTo((i - 2) * p.size, i % 2 ? -p.size * 0.7 : p.size * 0.7)
      ctx.stroke()
    },
  },
  tired: {
    count: 18, velocity: -26, sway: 30,
    draw: (ctx, p, t) => {
      ctx.rotate(Math.sin(t + p.phase) * 0.25)
      ctx.font = `700 ${p.size * 5}px sans-serif`
      ctx.fillText('z', 0, 0)
    },
  },
  neutral: { count: 24, velocity: -12, sway: 12, draw: (ctx, p) => dot(ctx, p.size) },
}

// Drifting color fields plus weather that matches the mood. Reads --mood from its parent.
export function MoodBackdrop({ type }: { type: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx || matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const painter = PAINTERS[type] ?? PAINTERS.neutral
    const { accent } = getMood(type)
    let width = 0
    let height = 0
    const resize = () => {
      const ratio = Math.min(devicePixelRatio, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = width * ratio
      canvas.height = height * ratio
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    }
    resize()
    addEventListener('resize', resize)

    const count = Math.round(painter.count * Math.min(1, Math.max(0.5, width / 1200)))
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random() * (height + 80) - 40,
      size: 4 + Math.random() * 5,
      speed: 0.6 + Math.random() * 0.8,
      phase: Math.random() * Math.PI * 2,
      spin: Math.random() * 2 - 1,
      tint: Math.random() < 0.4,
    }))

    let frame = 0
    let last = performance.now()
    const start = last
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      const time = now / 1000
      last = now
      ctx.clearRect(0, 0, width, height)
      const fade = Math.min(1, (now - start) / 800)
      for (const p of particles) {
        p.y += painter.velocity * p.speed * dt
        if (p.y > height + 40) p.y = -40
        if (p.y < -40) p.y = height + 40
        ctx.save()
        ctx.translate(p.x * width + Math.sin(time * 0.8 + p.phase) * painter.sway, p.y)
        ctx.globalAlpha = 0.85 * fade
        ctx.fillStyle = ctx.strokeStyle = p.tint ? accent : '#ffffff'
        ctx.lineCap = 'round'
        painter.draw(ctx, p, time)
        ctx.restore()
      }
      frame = requestAnimationFrame(tick) // paused by the browser in hidden tabs
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('resize', resize)
    }
  }, [type])

  return (
    <div className="mood-backdrop fixed inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <span className="mood-blob mood-blob-1" />
      <span className="mood-blob mood-blob-2" />
      <span className="mood-blob mood-blob-3" />
      <canvas ref={canvasRef} className="absolute inset-0 size-full" />
    </div>
  )
}
