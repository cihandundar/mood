'use client'

import { MoodCharacter } from '@/components/mood-character'
import { moodStyle } from '@/components/mood-visuals'
import { MOOD_TYPES, type MoodType } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

type Props = {
  value: MoodType
  onChange: (mood: MoodType) => void
  counts?: Record<string, number>
  className?: string
  characterClassName?: string
}

export function MoodPicker({ value, onChange, counts, className, characterClassName }: Props) {
  return (
    <div role="group" aria-label="Ruh hali" className={cn('grid grid-cols-4 gap-2', className)}>
      {(Object.keys(MOOD_TYPES) as MoodType[]).map((key) => (
        <button
          key={key}
          type="button"
          style={moodStyle(key)}
          aria-pressed={value === key}
          onClick={() => onChange(key)}
          className={cn(
            'relative flex flex-col items-center gap-1.5 rounded-2xl border-2 px-1 py-3 text-xs font-medium transition-[background-color,border-color,transform] duration-200 hover:-translate-y-1 hover:rotate-2 active:scale-90 sm:text-sm',
            value === key ? 'mood-tint border-(--mood)' : 'border-transparent hover:bg-muted'
          )}
        >
          <MoodCharacter type={key} live className={cn('size-12', characterClassName)} />
          {MOOD_TYPES[key].label}
          {counts && counts[key] > 0 && (
            <span
              aria-label={`Bugün ${counts[key]} kez`}
              className="absolute right-1 top-1 min-w-5 rounded-full bg-foreground px-1 text-xs leading-5 text-background tabular-nums"
            >
              {counts[key]}
            </span>
          )}
        </button>
      ))}
    </div>
  )
}
