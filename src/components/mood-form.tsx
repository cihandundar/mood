import Image from 'next/image'
import { MOOD_TYPES } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

// Pre-rendered image of a mood's 3D form (see renderMoodImage in lib/mood-3d).
export function MoodForm({ type, className, live = false }: { type: string; className?: string; live?: boolean }) {
  return (
    <Image
      src={`/moods/${type in MOOD_TYPES ? type : 'neutral'}.webp`}
      alt=""
      width={256}
      height={256}
      unoptimized
      draggable={false}
      className={cn('size-10 shrink-0 select-none', live && 'animate-float', className)}
    />
  )
}
