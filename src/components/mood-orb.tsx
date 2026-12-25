'use client'

import { useEffect, useRef, useState } from 'react'
import { MoodForm } from '@/components/mood-form'
import type { Orb } from '@/lib/mood-3d'
import { cn } from '@/lib/utils'

type Props = {
  type: string
  energy?: number // 1 is normal; higher moves and swells more
  pulseKey?: number // change it to send a wave through the form
  className?: string
}

// Live 3D form. Shows the pre-rendered image until WebGL is ready, or if it is unavailable.
export function MoodOrb({ type, energy = 1, pulseKey = 0, className }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const orbRef = useRef<Orb | null>(null)
  const latest = useRef({ type, energy })
  const [ready, setReady] = useState(false)

  useEffect(() => {
    latest.current = { type, energy }
    orbRef.current?.setMood(type)
    orbRef.current?.setEnergy(energy)
  }, [type, energy])

  useEffect(() => {
    if (pulseKey) orbRef.current?.pulse()
  }, [pulseKey])

  useEffect(() => {
    let cancelled = false
    import('@/lib/mood-3d')
      .then(({ createOrb }) => {
        if (cancelled || !canvasRef.current) return
        orbRef.current = createOrb(canvasRef.current, latest.current.type)
        orbRef.current.setEnergy(latest.current.energy)
        setReady(true)
      })
      .catch((error) => console.warn('3D view unavailable:', error))
    return () => {
      cancelled = true
      orbRef.current?.dispose()
      orbRef.current = null
      setReady(false)
    }
  }, [])

  return (
    <div className={cn('relative', className)} aria-hidden="true" onPointerDown={() => orbRef.current?.pulse()}>
      <span className="orb-glow" />
      <MoodForm type={type} className={cn('absolute inset-[9%] size-[82%] transition-opacity duration-500', ready && 'opacity-0')} />
      <canvas ref={canvasRef} className={cn('relative size-full transition-opacity duration-500', !ready && 'opacity-0')} />
    </div>
  )
}
