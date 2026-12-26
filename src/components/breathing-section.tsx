'use client'

import { useEffect, useState } from 'react'
import { MoodOrb } from '@/components/mood-orb'
import { moodStyle } from '@/components/mood-visuals'
import { Button } from '@/components/ui/button'

const PHASES = [
  { label: 'Nefes al', seconds: 4, scale: 1 },
  { label: 'Tut', seconds: 4, scale: 1 },
  { label: 'Nefes ver', seconds: 6, scale: 0.68 },
]
const ROUND_SECONDS = PHASES.reduce((sum, phase) => sum + phase.seconds, 0)
const ROUNDS = 4
const RESTING_SCALE = 0.68

function getPhase(elapsed: number) {
  let left = elapsed % ROUND_SECONDS
  for (const phase of PHASES) {
    if (left < phase.seconds) return { ...phase, remaining: phase.seconds - left }
    left -= phase.seconds
  }
  return { ...PHASES[0], remaining: PHASES[0].seconds }
}

// Guided breathing: the form grows and shrinks at the pace to follow.
export function BreathingSection() {
  const [elapsed, setElapsed] = useState<number | null>(null) // seconds; null when stopped
  const [finished, setFinished] = useState(false)
  const running = elapsed !== null

  useEffect(() => {
    if (elapsed === null) return
    const timer = setTimeout(() => {
      if (elapsed + 1 < ROUNDS * ROUND_SECONDS) return setElapsed(elapsed + 1)
      setElapsed(null)
      setFinished(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [elapsed])

  const phase = running ? getPhase(elapsed) : null

  return (
    <section id="nefes" style={moodStyle('calm')} className="mt-28 grid scroll-mt-8 items-center gap-10 lg:grid-cols-2">
      <div className="reveal">
        <h2 className="text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Bir dakika nefes al</h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
          Form büyürken nefes al, durunca tut, küçülürken yavaşça ver. Dört tur, hesap açmadan.
        </p>
        <Button
          size="lg"
          variant={running ? 'outline' : 'default'}
          className="mt-8"
          onClick={() => {
            setFinished(false)
            setElapsed(running ? null : 0)
          }}
        >
          {running ? 'Durdur' : finished ? 'Tekrar başla' : 'Başla'}
        </Button>
      </div>

      <div className="flex flex-col items-center">
        <div
          className="aspect-square w-full max-w-[22rem] ease-in-out sm:max-w-[28rem]"
          style={{
            transform: `scale(${phase?.scale ?? RESTING_SCALE})`,
            transitionProperty: 'transform',
            transitionDuration: `${phase?.seconds ?? 1}s`,
          }}
        >
          <MoodOrb type="calm" energy={0.6} className="size-full" />
        </div>
        <div className="min-h-20 text-center">
          <p className="text-3xl font-medium tracking-tight" aria-live="polite">
            {phase?.label ?? (finished ? 'Eline sağlık' : 'Hazır olunca başla')}
          </p>
          {phase && (
            <p className="mt-1 tabular-nums text-muted-foreground" aria-hidden="true">
              {phase.remaining} sn, {Math.floor((elapsed ?? 0) / ROUND_SECONDS) + 1}. tur / {ROUNDS}
            </p>
          )}
        </div>
      </div>
    </section>
  )
}
