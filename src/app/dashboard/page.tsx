'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { AppShell } from '@/components/app-shell'
import { CheckInModal, type CheckInData } from '@/components/checkin-modal'
import { MoodCharts } from '@/components/charts/mood-charts'
import { CheckInsSection } from '@/components/dashboard/checkins-section'
import { DailySummaryCard } from '@/components/dashboard/daily-summary-card'
import { JournalEntryCard } from '@/components/dashboard/journal-entry-card'
import { JournalModal } from '@/components/dashboard/journal-modal'
import { DayDetailModal } from '@/components/dashboard/day-detail-modal'
import { RecentDaysCard } from '@/components/dashboard/recent-days-card'
import { Button } from '@/components/ui/button'
import { parseCheckIns } from '@/lib/checkins'
import { useAuth } from '@/lib/hooks/useAuth'
import { useJournalsByDate } from '@/lib/hooks/useJournal'
import { getTodayDate, useDailySummary, useMoodHistory, useSaveCheckIn } from '@/lib/hooks/useMood'

export default function Dashboard() {
  const { user, loading } = useAuth()
  const userId = user?.id || ''
  const today = getTodayDate()
  const saveCheckIn = useSaveCheckIn()
  const { data: dailySummary, isSuccess: summaryLoaded } = useDailySummary(userId, today)
  const { data: moodHistory } = useMoodHistory(userId, 7)
  const { data: journalsToday } = useJournalsByDate(userId, today)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [isJournalOpen, setIsJournalOpen] = useState(false)
  const [isCheckInOpen, setIsCheckInOpen] = useState(false)
  const checkIns = useMemo(() => parseCheckIns(moodHistory), [moodHistory])

  const handleCheckInSave = async (data: CheckInData) => {
    await saveCheckIn.mutateAsync({ userId, data })
  }

  return (
    <AppShell
      user={user}
      loading={loading}
      title="Özet"
      description={new Date().toLocaleDateString('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' })}
      actions={
        <>
          <Button variant="outline" onClick={() => setIsCheckInOpen(true)}>Kısa check‑in</Button>
          <Button onClick={() => setIsJournalOpen(true)}>Günlüğe yaz</Button>
        </>
      }
    >
      <div className="space-y-6">
        {dailySummary ? (
          <DailySummaryCard summary={dailySummary} />
        ) : (
          <div className="flex flex-col items-start justify-center gap-4 rounded-3xl bg-card p-8">
            {summaryLoaded ? (
              <>
                <h2 className="text-xl font-semibold">Bugün henüz kayıt yok</h2>
                <Button asChild><Link href="/">Ruh halini kaydet</Link></Button>
              </>
            ) : (
              <p className="text-muted-foreground">Yükleniyor...</p>
            )}
          </div>
        )}
        <RecentDaysCard moods={moodHistory ?? []} onSelectDay={setSelectedDay} />

        <MoodCharts userId={userId} />

        {journalsToday && journalsToday.length > 0 && (
          <section>
            <h2 className="mb-4 text-xl font-semibold">Bugünkü notların</h2>
            <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
              {journalsToday.map((j) => <JournalEntryCard key={j.id} entry={j} />)}
            </div>
          </section>
        )}

        <CheckInsSection items={checkIns} />
      </div>

      {isCheckInOpen && <CheckInModal open onClose={() => setIsCheckInOpen(false)} onSave={handleCheckInSave} />}
      {selectedDay && <DayDetailModal date={selectedDay} userId={userId} onClose={() => setSelectedDay(null)} />}
      <JournalModal userId={userId} open={isJournalOpen} onClose={() => setIsJournalOpen(false)} />
    </AppShell>
  )
}
