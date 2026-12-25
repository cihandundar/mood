'use client'

import { useEffect, useRef } from 'react'
import { MoodCharacter } from '@/components/mood-character'
import { getMood } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

export type PitItem = { id: string; type: string }

type Body = { x: number; y: number; vx: number; vy: number; angle: number; r: number; held: boolean }

type Props = {
  items: PitItem[]
  size: number
  onSelect?: (type: string) => void
  className?: string
}

const GRAVITY = 2200
const BOUNCE = 0.45
const STEP = 1 / 120

function simulate(bodies: Body[], width: number, height: number) {
  for (const b of bodies) {
    if (!b.held) {
      b.vy += GRAVITY * STEP
      b.x += b.vx * STEP
      b.y += b.vy * STEP
    }
    b.angle += (b.vx / b.r) * STEP
  }
  for (let i = 0; i < bodies.length; i++) {
    for (let j = i + 1; j < bodies.length; j++) {
      const a = bodies[i]
      const b = bodies[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const distance = Math.hypot(dx, dy) || 0.01
      const overlap = a.r + b.r - distance
      if (overlap <= 0) continue
      const nx = dx / distance
      const ny = dy / distance
      const shareA = a.held ? 0 : b.held ? 1 : 0.5
      a.x -= nx * overlap * shareA
      a.y -= ny * overlap * shareA
      b.x += nx * overlap * (1 - shareA)
      b.y += ny * overlap * (1 - shareA)
      const approach = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
      if (approach >= 0) continue
      const impulse = approach * (1 + (approach < -120 ? BOUNCE : 0))
      a.vx += impulse * nx * shareA
      a.vy += impulse * ny * shareA
      b.vx -= impulse * nx * (1 - shareA)
      b.vy -= impulse * ny * (1 - shareA)
    }
  }
  for (const b of bodies) {
    if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * BOUNCE }
    if (b.x > width - b.r) { b.x = width - b.r; b.vx = -Math.abs(b.vx) * BOUNCE }
    if (b.y > height - b.r) {
      b.y = height - b.r
      b.vy = b.vy > 120 ? -b.vy * BOUNCE : 0
      b.vx *= 0.985
    }
    b.vx *= 0.998
  }
}

// Characters that fall, pile up and can be thrown around.
export function MoodPit({ items, size, onSelect, className }: Props) {
  const rootRef = useRef<HTMLDivElement>(null)
  const bodiesRef = useRef(new Map<string, Body>())
  const wakeRef = useRef<() => void>(() => {})

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const bodies = bodiesRef.current
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    let frame = 0
    let last = 0
    let carry = 0
    let quiet = 0
    let visible = false

    const paint = () => {
      for (const el of root.querySelectorAll<HTMLElement>('[data-pit]')) {
        const b = bodies.get(el.dataset.pit!)
        if (b) el.style.transform = `translate(${b.x - el.offsetWidth / 2}px, ${b.y - el.offsetHeight / 2}px) rotate(${b.angle}rad)`
      }
    }
    const tick = (now: number) => {
      const list = [...bodies.values()]
      carry += Math.min(0.05, (now - last) / 1000)
      last = now
      while (carry >= STEP) {
        simulate(list, root.clientWidth, root.clientHeight)
        carry -= STEP
      }
      paint()
      const moving = list.some((b) => b.held || Math.hypot(b.vx, b.vy) > 30)
      quiet = moving ? 0 : quiet + 1
      frame = visible && quiet < 40 ? requestAnimationFrame(tick) : 0
    }
    const wake = () => {
      if (still) {
        const list = [...bodies.values()]
        for (let i = 0; i < 600; i++) simulate(list, root.clientWidth, root.clientHeight)
        paint()
        return
      }
      quiet = 0
      if (!frame && visible) {
        last = performance.now()
        frame = requestAnimationFrame(tick)
      }
    }
    wakeRef.current = wake

    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible) wake()
    })
    seen.observe(root)
    const resized = new ResizeObserver(wake)
    resized.observe(root)

    let drag: { body: Body; dx: number; dy: number; time: number; startX: number; startY: number } | null = null
    let dragged = false
    const local = (e: PointerEvent) => {
      const box = root.getBoundingClientRect()
      return { x: e.clientX - box.left, y: e.clientY - box.top }
    }
    const onDown = (e: PointerEvent) => {
      dragged = false
      const el = (e.target as Element).closest<HTMLElement>('[data-pit]')
      const body = el && bodies.get(el.dataset.pit!)
      if (!body || still) return
      const { x, y } = local(e)
      body.held = true
      body.vx = body.vy = 0
      drag = { body, dx: body.x - x, dy: body.y - y, time: e.timeStamp, startX: x, startY: y }
      wake()
    }
    const onMove = (e: PointerEvent) => {
      const { x, y } = local(e)
      if (drag) {
        const { body } = drag
        const dt = Math.max(0.008, (e.timeStamp - drag.time) / 1000)
        const nextX = x + drag.dx
        const nextY = y + drag.dy
        body.vx = body.vx * 0.5 + ((nextX - body.x) / dt) * 0.5
        body.vy = body.vy * 0.5 + ((nextY - body.y) / dt) * 0.5
        body.x = nextX
        body.y = nextY
        drag.time = e.timeStamp
        if (Math.hypot(x - drag.startX, y - drag.startY) > 6) dragged = true
      } else if (e.pointerType === 'mouse' && !still) {
        // Nudge characters the mouse sweeps across.
        for (const b of bodies.values()) {
          if (Math.hypot(b.x - x, b.y - y) < b.r) {
            b.vx += e.movementX * 9
            b.vy += Math.min(0, e.movementY) * 9 - Math.abs(e.movementX) * 4
            wake()
          }
        }
      }
    }
    const onUp = () => {
      if (!drag) return
      const { body } = drag
      body.held = false
      const speed = Math.hypot(body.vx, body.vy)
      if (speed > 1800) {
        body.vx *= 1800 / speed
        body.vy *= 1800 / speed
      }
      drag = null
      // Reset after the click that follows this release, if there is one.
      setTimeout(() => { dragged = false })
      wake()
    }
    // A throw should not count as a click.
    const onClick = (e: MouseEvent) => {
      if (dragged) e.stopPropagation()
    }
    root.addEventListener('pointerdown', onDown)
    root.addEventListener('click', onClick, true)
    addEventListener('pointermove', onMove, { passive: true })
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    return () => {
      cancelAnimationFrame(frame)
      seen.disconnect()
      resized.disconnect()
      root.removeEventListener('pointerdown', onDown)
      root.removeEventListener('click', onClick, true)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onUp)
      removeEventListener('pointercancel', onUp)
    }
  }, [])

  // New items drop in from above; existing ones keep their place.
  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const bodies = bodiesRef.current
    const ids = new Set(items.map((item) => item.id))
    for (const id of bodies.keys()) if (!ids.has(id)) bodies.delete(id)
    let dropped = 0
    for (const { id } of items) {
      if (bodies.has(id)) continue
      const r = size * 0.46
      bodies.set(id, {
        x: r + Math.random() * Math.max(1, root.clientWidth - r * 2),
        y: -r - dropped * size * 0.7,
        vx: Math.random() * 240 - 120,
        vy: 0,
        angle: Math.random() - 0.5,
        r,
        held: false,
      })
      dropped += 1
    }
    for (const body of bodies.values()) body.r = size * 0.46
    wakeRef.current()
  }, [items, size])

  return (
    <div ref={rootRef} className={cn('relative touch-pan-y select-none overflow-hidden', className)}>
      {items.map((item) => {
        const shared = {
          'data-pit': item.id,
          style: { width: size, height: size, transform: 'translateY(-200%)' },
          className: 'absolute left-0 top-0 cursor-grab active:cursor-grabbing',
        }
        const character = <MoodCharacter type={item.type} className="size-full" />
        return onSelect ? (
          <button key={item.id} type="button" aria-label={getMood(item.type).label} onClick={() => onSelect(item.type)} {...shared}>
            {character}
          </button>
        ) : (
          <div key={item.id} title={getMood(item.type).label} {...shared}>{character}</div>
        )
      })}
    </div>
  )
}
