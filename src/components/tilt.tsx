'use client'

import { useRef } from 'react'
import { cn } from '@/lib/utils'

// Surface that turns toward the pointer. Children can use translate-z-* for depth.
export function Tilt({ className, ...props }: React.ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)
  return (
    <div
      ref={ref}
      className={cn('tilt', className)}
      onPointerMove={(e) => {
        const el = ref.current
        if (!el || e.pointerType !== 'mouse') return
        const box = el.getBoundingClientRect()
        const x = (e.clientX - box.left) / box.width
        const y = (e.clientY - box.top) / box.height
        el.style.setProperty('--tilt-x', `${((0.5 - y) * 9).toFixed(2)}deg`)
        el.style.setProperty('--tilt-y', `${((x - 0.5) * 9).toFixed(2)}deg`)
        el.style.setProperty('--shine-x', `${(x * 100).toFixed(1)}%`)
        el.style.setProperty('--shine-y', `${(y * 100).toFixed(1)}%`)
      }}
      onPointerLeave={() => {
        ref.current?.style.setProperty('--tilt-x', '0deg')
        ref.current?.style.setProperty('--tilt-y', '0deg')
      }}
      {...props}
    />
  )
}
