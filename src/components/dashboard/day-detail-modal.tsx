"use client"

import { useMemo } from 'react'
import { Modal } from '@/components/modal'
import { MoodCharacter } from '@/components/mood-character'
import { MoodBreakdown } from '@/components/mood-visuals'
import { CheckInMeters } from '@/components/dashboard/checkins-section'
import { JournalEntryCard } from '@/components/dashboard/journal-entry-card'
import { parseCheckIns } from '@/lib/checkins'
import { parseDateKey } from '@/lib/date'
import { useJournalsByDate } from '@/lib/hooks/useJournal'
import { getMood, useMoodSummaryByDate } from '@/lib/hooks/useMood'

const formatDay = (date: string) =>
  parseDateKey(date).toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })

export function DayDetailModal({ date, userId, onClose }: { date: string; userId: string; onClose: () => void }) {
  const { data: summary, isLoading: summaryLoading } = useMoodSummaryByDate(userId, date)
  const { data: journals, isLoading: journalsLoading } = useJournalsByDate(userId, date)
  const checkIns = useMemo(() => parseCheckIns(summary?.moods), [summary])
  const loading = summaryLoading || journalsLoading
  const hasJournals = !!journals && journals.length > 0

  return (
    <Modal
      title={formatDay(date)}
      description={summary ? `${summary.totalMoods} kayıt, en çok ${getMood(summary.mostFrequentMood).label}` : undefined}
      onClose={onClose}
      className="max-w-2xl"
    >
      {loading && <p className="text-muted-foreground" role="status">Yükleniyor...</p>}
      {!loading && !summary && !hasJournals && (
        <p className="text-muted-foreground">Bu güne ait kayıt bulunamadı.</p>
      )}

      <div className="space-y-8">
        {summary && (
          <>
            <section>
              <MoodCharacter type={summary.mostFrequentMood} live effects className="mx-auto mb-5 mt-4 size-32" />
              <h3 className="mb-3 font-semibold">Dağılım</h3>
              <MoodBreakdown counts={summary.moodCounts} />
            </section>
            <section>
              <h3 className="mb-3 font-semibold">Gün içinde</h3>
              <ol className="divide-y">
                {summary.moods.map((mood) => (
                  <li key={mood.id} className="flex items-center gap-3 py-2 text-sm">
                    <time dateTime={mood.created_at} className="w-12 text-muted-foreground tabular-nums">
                      {new Date(mood.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                    </time>
                    <MoodCharacter type={mood.mood_type} className="size-8" />
                    {getMood(mood.mood_type).label}
                    <span className="ml-auto text-muted-foreground tabular-nums">{mood.intensity}/10</span>
                  </li>
                ))}
              </ol>
            </section>
          </>
        )}

        {hasJournals && (
          <section>
            <h3 className="mb-3 font-semibold">Notlar</h3>
            <div className="space-y-3">
              {journals.map((j) => <JournalEntryCard key={j.id} entry={j} />)}
            </div>
          </section>
        )}

        {checkIns.length > 0 && (
          <section>
            <h3 className="mb-3 font-semibold">Check‑in&apos;ler</h3>
            <div className="space-y-3">
              {checkIns.map((item, index) => (
                <div key={index} className="rounded-xl border p-4">
                  <CheckInMeters item={item} />
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </Modal>
  )
}
