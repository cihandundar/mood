'use client'

import { useEffect, useRef, useState } from 'react'
import { MoodCharacter } from '@/components/mood-character'
import { burst } from '@/lib/burst'
import { getMood } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

// Large character: looks at the pointer and reacts when poked.
export function LiveCharacter({ type, className, tempo = 1 }: { type: string; className?: string; tempo?: number }) {
  const ref = useRef<HTMLButtonElement>(null)
  const [pokes, setPokes] = useState(0)

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const el = ref.current
      if (!el) return
      const box = el.getBoundingClientRect()
      const dx = e.clientX - (box.left + box.width / 2)
      const dy = e.clientY - (box.top + box.height / 2)
      const reach = Math.min(1, Math.hypot(dx, dy) / 300) * 6
      const angle = Math.atan2(dy, dx)
      el.style.setProperty('--gaze-x', `${(Math.cos(angle) * reach).toFixed(2)}px`)
      el.style.setProperty('--gaze-y', `${(Math.sin(angle) * reach).toFixed(2)}px`)
    }
    addEventListener('pointermove', onMove, { passive: true })
    return () => removeEventListener('pointermove', onMove)
  }, [])

  return (
    <button
      ref={ref}
      type="button"
      aria-label={`${getMood(type).label} karakterini dürt`}
      style={{ '--tempo': tempo } as React.CSSProperties}
      onClick={(e) => {
        const box = e.currentTarget.getBoundingClientRect()
        burst(box.left + box.width / 2, box.top + box.height / 2, type, 24)
        setPokes((n) => n + 1)
      }}
      className={cn('block shrink-0 rounded-full', className)}
    >
      <span key={`${type}-${pokes}`} className={cn('block size-full', pokes ? 'animate-poke' : 'animate-mood-in')}>
        <MoodCharacter type={type} live effects className="size-full" />
      </span>
    </button>
  )
}
