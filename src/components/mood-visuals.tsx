import type { CSSProperties } from 'react'
import { MOOD_BAR_ORDER, getMood } from '@/lib/hooks/useMood'
import { MoodCharacter } from '@/components/mood-character'
import { cn } from '@/lib/utils'

export function moodStyle(type: string): CSSProperties {
  const { color, accent } = getMood(type)
  return { '--mood': color, '--mood-accent': accent } as CSSProperties
}

type Counts = Record<string, number>

function orderedCounts(counts: Counts) {
  return MOOD_BAR_ORDER.filter((type) => counts[type] > 0).map((type) => ({
    type,
    count: counts[type],
    ...getMood(type),
  }))
}

// One segment per mood, sized by how often it was recorded.
export function MoodBar({ counts, className }: { counts: Counts; className?: string }) {
  const items = orderedCounts(counts)
  return (
    <div
      role="img"
      aria-label={items.map((item) => `${item.label}: ${item.count}`).join(', ')}
      className={cn('flex h-3 w-full gap-0.5 overflow-hidden rounded', className)}
    >
      {items.map((item) => (
        <span
          key={item.type}
          title={`${item.label}: ${item.count}`}
          style={{ flexGrow: item.count, backgroundColor: item.color }}
          className="min-w-1 basis-0 transition-[flex-grow] duration-700"
        />
      ))}
    </div>
  )
}

export function MoodLegend({ counts }: { counts: Counts }) {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm">
      {orderedCounts(counts).map((item) => (
        <li key={item.type} className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ backgroundColor: item.color }} aria-hidden="true" />
          {item.label}
          <span className="text-muted-foreground tabular-nums">{item.count}</span>
        </li>
      ))}
    </ul>
  )
}

// Labelled horizontal bars on a shared scale, for comparing moods.
export function MoodBreakdown({ counts, showEmpty = false }: { counts: Counts; showEmpty?: boolean }) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0)
  const max = Math.max(1, ...Object.values(counts))
  const items = MOOD_BAR_ORDER
    .map((type) => ({ type, count: counts[type] ?? 0, ...getMood(type) }))
    .filter((item) => showEmpty || item.count > 0)
    .sort((a, b) => b.count - a.count)

  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li
          key={item.type}
          title={`${item.label}: ${item.count} kayıt`}
          className="grid grid-cols-[6.5rem_1fr_4.5rem] items-center gap-3 text-sm"
        >
          <span className="flex items-center gap-2">
            <MoodCharacter type={item.type} className="size-6" />
            {item.label}
          </span>
          <span className="h-3">
            <span
              className="animate-grow block h-full rounded-r transition-[width] duration-700"
              style={{ width: `${(item.count / max) * 100}%`, backgroundColor: item.color }}
            />
          </span>
          <span className="text-right tabular-nums">
            {item.count}
            <span className="ml-1.5 text-muted-foreground">
              %{total > 0 ? Math.round((item.count / total) * 100) : 0}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}
