import Link from 'next/link'
import { MoodCharacter } from '@/components/mood-character'
import { MoodBar } from '@/components/mood-visuals'
import { getDateKey } from '@/lib/date'
import { getDominantMood, getMood } from '@/lib/hooks/useMood'
import type { MoodEntry } from '@/lib/supabase'

type Props = { moods: MoodEntry[]; onSelectDay: (date: string) => void }

export function RecentDaysCard({ moods, onSelectDay }: Props) {
  const days = Array.from({ length: 7 }, (_, i) => {
    const date = new Date()
    date.setDate(date.getDate() - (6 - i))
    return { key: getDateKey(date), date, counts: {} as Record<string, number>, total: 0 }
  })
  const byKey = new Map(days.map((day) => [day.key, day]))
  for (const mood of moods) {
    const day = byKey.get(getDateKey(new Date(mood.created_at)))
    if (!day) continue
    day.counts[mood.mood_type] = (day.counts[mood.mood_type] || 0) + 1
    day.total += 1
  }

  return (
    <section className="rounded-3xl bg-card p-4 sm:p-7">
      <div className="mb-4 flex items-baseline justify-between px-1">
        <h2 className="text-xl font-semibold">Haftanın ruh hali</h2>
        <Link href="/history" className="text-sm font-medium text-primary underline underline-offset-4">Takvimi aç</Link>
      </div>
      <div className="grid grid-cols-7 gap-1 sm:gap-3">
        {days.map((day, index) => {
          const mood = day.total > 0 ? getDominantMood(day.counts) : null
          return (
            <button
              key={day.key}
              type="button"
              onClick={() => onSelectDay(day.key)}
              className="group flex min-w-0 flex-col items-center gap-2 rounded-2xl px-1 py-3 transition-[background-color,transform] duration-200 hover:-translate-y-1.5 hover:bg-muted active:scale-95"
            >
              <span className={index === 6 ? 'text-sm font-semibold' : 'text-sm text-muted-foreground'}>
                {index === 6 ? 'Bugün' : day.date.toLocaleDateString('tr-TR', { weekday: 'short' })}
              </span>
              {mood ? (
                <span className="animate-mood-in" style={{ animationDelay: `${200 + index * 80}ms` }}>
                  <MoodCharacter type={mood} live className="size-10 sm:size-20" />
                </span>
              ) : (
                <span className="flex size-10 items-center justify-center sm:size-20">
                  <span className="size-8 rounded-full border-2 border-dashed border-input sm:size-16" />
                </span>
              )}
              <span className="sr-only sm:not-sr-only sm:text-sm">{mood ? getMood(mood).label : 'Kayıt yok'}</span>
              {mood && <MoodBar counts={day.counts} className="h-1.5 sm:h-2" />}
            </button>
          )
        })}
      </div>
    </section>
  )
}
