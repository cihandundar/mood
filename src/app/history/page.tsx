"use client"

import { useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { useAuth } from '@/lib/hooks/useAuth'
import { DayDetailModal } from '@/components/dashboard/day-detail-modal'
import { MoodCalendar } from '@/components/dashboard/mood-calendar'

export default function HistoryPage() {
  const { user, loading } = useAuth()
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  return (
    <AppShell user={user} loading={loading} title="Ruh hali takvimi" description="Her gün, o gün en çok hissettiğin duyguyu gösterir.">
      {user && <MoodCalendar userId={user.id} onSelectDay={setSelectedDay} />}
      {user && selectedDay && (
        <DayDetailModal date={selectedDay} userId={user.id} onClose={() => setSelectedDay(null)} />
      )}
    </AppShell>
  )
}
