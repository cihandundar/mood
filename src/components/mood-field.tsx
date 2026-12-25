'use client'

import { useEffect, useRef, useState } from 'react'
import { MoodForm } from '@/components/mood-form'
import type { Field, FieldItem } from '@/lib/mood-3d'
import { cn } from '@/lib/utils'

type Props = { items: FieldItem[]; onSelect?: (type: string) => void; className?: string }

// 3D forms with physics. Decorative: offer the same actions elsewhere for keyboard users.
export function MoodField({ items, onSelect, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fieldRef = useRef<Field | null>(null)
  const latest = useRef({ items, onSelect })
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    latest.current = { items, onSelect }
    fieldRef.current?.setItems(items)
  }, [items, onSelect])

  useEffect(() => {
    let cancelled = false
    import('@/lib/mood-3d')
      .then(({ createField }) => {
        if (cancelled || !canvasRef.current) return
        fieldRef.current = createField(canvasRef.current, (type) => latest.current.onSelect?.(type))
        fieldRef.current.setItems(latest.current.items)
      })
      .catch((error) => {
        console.warn('3D view unavailable:', error)
        if (!cancelled) setFailed(true)
      })
    return () => {
      cancelled = true
      fieldRef.current?.dispose()
      fieldRef.current = null
    }
  }, [])

  return (
    <div className={cn('relative overflow-hidden', className)} aria-hidden="true">
      <canvas ref={canvasRef} className="size-full touch-pan-y" />
      {failed && (
        <div className="absolute inset-0 flex flex-wrap content-end justify-center gap-2 p-4">
          {items.map((item) => <MoodForm key={item.id} type={item.type} className="size-14" />)}
        </div>
      )}
    </div>
  )
}
