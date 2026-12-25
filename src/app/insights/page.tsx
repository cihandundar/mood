"use client"

import { useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { useAuth } from '@/lib/hooks/useAuth'
import { MoodCharts } from '@/components/charts/mood-charts'

const SELECT_CLASS = 'h-10 rounded-lg border border-input bg-card px-3 text-sm'

export default function InsightsPage() {
  const { user, loading } = useAuth()
  const [weeklyDays, setWeeklyDays] = useState(7)
  const [yearlyDays, setYearlyDays] = useState(365)

  return (
    <AppShell
      user={user}
      loading={loading}
      title="İçgörüler"
      description="Duygularının zaman içindeki seyri."
      actions={
        <>
          <label className="flex items-center gap-2 text-sm">
            Yoğunluk
            <select className={SELECT_CLASS} value={weeklyDays} onChange={(e) => setWeeklyDays(Number(e.target.value))}>
              <option value={7}>7 gün</option>
              <option value={14}>14 gün</option>
              <option value={30}>30 gün</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-sm">
            Dağılım
            <select className={SELECT_CLASS} value={yearlyDays} onChange={(e) => setYearlyDays(Number(e.target.value))}>
              <option value={90}>90 gün</option>
              <option value={180}>180 gün</option>
              <option value={365}>365 gün</option>
            </select>
          </label>
        </>
      }
    >
      {user && <MoodCharts userId={user.id} weeklyDays={weeklyDays} yearlyDays={yearlyDays} />}
    </AppShell>
  )
}
