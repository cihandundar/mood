"use client"

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  ResponsiveContainer,
} from 'recharts'
import type { TooltipProps } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { MoodBreakdown } from '@/components/mood-visuals'
import { useMoodHistory } from '@/lib/hooks/useMood'
import { getDateKey, parseDateKey } from '@/lib/date'
import { memo, useMemo } from 'react'

type Props = {
  userId: string
  weeklyDays?: number
  yearlyDays?: number
}

type MoodEntryLike = {
  mood_type: string
  intensity: number
  created_at: string
}

function getLastNDays(n: number): string[] {
  const days: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(getDateKey(d))
  }
  return days
}

function aggregateDailyAverage(entries: MoodEntryLike[], days: number) {
  const keys = getLastNDays(days)
  const map: Record<string, { sum: number; count: number }> = {}
  for (const k of keys) map[k] = { sum: 0, count: 0 }

  for (const e of entries) {
    const day = getDateKey(new Date(e.created_at))
    if (day in map) {
      map[day].sum += Number(e.intensity) || 0
      map[day].count += 1
    }
  }

  return keys.map((k) => ({
    day: parseDateKey(k).toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }),
    average: map[k].count > 0 ? Number((map[k].sum / map[k].count).toFixed(2)) : null,
  }))
}

function countMoods(entries: MoodEntryLike[]) {
  const counts: Record<string, number> = {}
  for (const e of entries) counts[e.mood_type] = (counts[e.mood_type] || 0) + 1
  return counts
}

const avgTooltipFormatter: NonNullable<TooltipProps<number, string>['formatter']> = (value) => [
  `${value}/10`,
  'Ortalama',
]

function MoodChartsComponent({ userId, weeklyDays = 7, yearlyDays = 365 }: Props) {
  const weekly = useMoodHistory(userId, weeklyDays)
  const yearly = useMoodHistory(userId, yearlyDays)

  const weeklyAvg = useMemo(() => aggregateDailyAverage(weekly.data || [], weeklyDays), [weekly.data, weeklyDays])
  const distribution = useMemo(() => countMoods(yearly.data || []), [yearly.data])

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Ortalama yoğunluk</CardTitle>
          <CardDescription>Son {weeklyDays} gün, 10 üzerinden</CardDescription>
        </CardHeader>
        <CardContent className="h-72">
          {weekly.data?.length === 0 ? (
            <EmptyChart />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={weeklyAvg} margin={{ top: 8, right: 16, left: 0, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" />
                <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={16} tick={{ fill: 'var(--muted-foreground)', fontSize: 13 }} />
                <YAxis domain={[0, 10]} ticks={[0, 5, 10]} width={28} tickLine={false} axisLine={false} tick={{ fill: 'var(--muted-foreground)', fontSize: 13 }} />
                <ReTooltip formatter={avgTooltipFormatter} contentStyle={{ borderRadius: 12, borderColor: 'var(--border)', background: 'var(--popover)' }} itemStyle={{ color: 'var(--foreground)' }} />
                <Line type="monotone" dataKey="average" stroke="var(--mood-accent, var(--primary))" strokeWidth={2} connectNulls dot={{ r: 4, fill: 'var(--mood-accent, var(--primary))', stroke: 'var(--popover)', strokeWidth: 2 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Duygu dağılımı</CardTitle>
          <CardDescription>Son {yearlyDays} gün, kayıt sayısı</CardDescription>
        </CardHeader>
        <CardContent className="min-h-72">
          {yearly.data?.length === 0 ? <EmptyChart /> : <MoodBreakdown counts={distribution} showEmpty />}
        </CardContent>
      </Card>
    </div>
  )
}

function EmptyChart() {
  return (
    <p className="flex h-full min-h-60 items-center justify-center text-center text-muted-foreground">
      Bu aralıkta kayıt yok.
    </p>
  )
}

export const MoodCharts = memo(MoodChartsComponent)
