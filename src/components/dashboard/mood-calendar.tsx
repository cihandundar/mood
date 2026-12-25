"use client"

import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { LiveCharacter } from '@/components/live-character'
import { MoodCharacter } from '@/components/mood-character'
import { MoodBar, MoodLegend, moodStyle } from '@/components/mood-visuals'
import { Button } from '@/components/ui/button'
import { getDateKey } from '@/lib/date'
import { getDominantMood, getMood, useMonthEntries } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function MoodCalendar({ userId, onSelectDay }: { userId: string; onSelectDay: (date: string) => void }) {
  const now = new Date()
  const [offset, setOffset] = useState(0) // months relative to the current one
  const month = new Date(now.getFullYear(), now.getMonth() + offset, 1)
  const year = month.getFullYear()
  const monthIndex = month.getMonth()
  const { data, isLoading, isError } = useMonthEntries(userId, year, monthIndex)

  const todayKey = getDateKey(now)
  const leadingBlanks = (month.getDay() + 6) % 7 // weeks start on Monday
  const dayCount = new Date(year, monthIndex + 1, 0).getDate()
  const total = Object.values(data?.totals ?? {}).reduce((sum, count) => sum + count, 0)

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_20rem]">
      <section className="rounded-3xl bg-card p-4 sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-2xl font-semibold" aria-live="polite">
            {month.toLocaleDateString('tr-TR', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" aria-label="Önceki ay" onClick={() => setOffset((o) => o - 1)}>
              <ChevronLeft />
            </Button>
            <Button variant="ghost" size="icon" aria-label="Sonraki ay" disabled={offset === 0} onClick={() => setOffset((o) => o + 1)}>
              <ChevronRight />
            </Button>
          </div>
        </div>

        {isError && (
          <p className="mb-4 text-sm text-destructive" role="alert">Kayıtlar yüklenemedi. Lütfen tekrar dene.</p>
        )}

        <div className={cn('grid grid-cols-7 gap-1 transition-opacity sm:gap-2', isLoading && 'opacity-50')}>
          {WEEKDAYS.map((day) => (
            <span key={day} className="pb-1 text-center text-xs text-muted-foreground sm:text-sm">{day}</span>
          ))}
          {Array.from({ length: leadingBlanks }, (_, i) => <span key={`blank-${i}`} />)}
          {Array.from({ length: dayCount }, (_, i) => {
            const date = new Date(year, monthIndex, i + 1)
            const key = getDateKey(date)
            const counts = data?.days[key]
            const mood = counts && getDominantMood(counts)
            const hasNote = data?.noteDays.has(key) ?? false
            const label = [
              date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' }),
              mood ? getMood(mood).label : 'ruh hali kaydı yok',
              hasNote && 'not var',
            ].filter(Boolean).join(', ')

            return (
              <button
                key={key}
                type="button"
                aria-label={label}
                title={label}
                disabled={!mood && !hasNote}
                onClick={() => onSelectDay(key)}
                className="group flex flex-col items-center gap-1 rounded-xl py-1.5 enabled:hover:bg-muted"
              >
                {mood ? (
                  <span className="animate-mood-in" style={{ animationDelay: `${i * 22}ms` }}>
                    <MoodCharacter type={mood} className="size-9 transition-transform duration-300 ease-[cubic-bezier(0.2,1.8,0.4,1)] group-hover:rotate-12 group-hover:scale-125 sm:size-14" />
                  </span>
                ) : (
                  <span className="flex size-9 items-center justify-center sm:size-14">
                    <span className={cn('size-7 rounded-full sm:size-11', key > todayKey ? 'border border-dashed border-input' : 'bg-muted')} />
                  </span>
                )}
                <span
                  className={cn(
                    'flex items-center gap-1 rounded-full px-1.5 text-xs leading-5 tabular-nums',
                    key === todayKey ? 'bg-foreground text-background' : 'text-muted-foreground'
                  )}
                >
                  {i + 1}
                  {hasNote && <span className={cn('size-1.5 rounded-full', key === todayKey ? 'bg-background' : 'bg-primary')} />}
                </span>
              </button>
            )
          })}
        </div>
        <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground">
          <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
          Günlük notu olan gün
        </p>
      </section>

      <aside className="rounded-3xl bg-card p-6">
        {data && total > 0 ? (
          <MonthSummary totals={data.totals} total={total} />
        ) : (
          <p className="text-muted-foreground">{isLoading ? 'Yükleniyor...' : 'Bu ay henüz ruh hali kaydı yok.'}</p>
        )}
      </aside>
    </div>
  )
}

function MonthSummary({ totals, total }: { totals: Record<string, number>; total: number }) {
  const dominant = getDominantMood(totals)
  return (
    <div style={moodStyle(dominant)}>
      <LiveCharacter type={dominant} className="mx-auto size-36" />
      <h2 className="mt-4 text-center text-xl font-semibold">Bu ay en çok {getMood(dominant).label}</h2>
      <p className="mb-5 mt-1 text-center text-sm text-muted-foreground">{total} kayıt</p>
      <MoodBar counts={totals} className="mb-4 h-4" />
      <MoodLegend counts={totals} />
    </div>
  )
}
