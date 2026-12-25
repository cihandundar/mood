'use client'

import { useState } from 'react'
import { useAuth } from '@/lib/hooks/useAuth'
import { getMood, useAddMood, useTodayMoods, MOOD_TYPES, type MoodType } from '@/lib/hooks/useMood'
import { AppShell } from '@/components/app-shell'
import { FeaturesSection } from '@/components/features-section'
import { HeroSection } from '@/components/hero-section'
import { MoodCharacter } from '@/components/mood-character'
import { MoodPicker } from '@/components/mood-picker'
import { PageLoading } from '@/components/page-loading'
import { Button } from '@/components/ui/button'

const DEFAULT_INTENSITY = 5

export default function Home() {
  const { user, loading } = useAuth()
  const addMood = useAddMood()
  const { data: todayMoods } = useTodayMoods(user?.id || '')
  const [picked, setPicked] = useState<MoodType | null>(null)
  const [intensity, setIntensity] = useState(DEFAULT_INTENSITY)

  // Until something is picked, start from the latest mood of the day.
  const latest = todayMoods?.[0]?.mood_type
  const selected: MoodType = picked ?? (latest && latest in MOOD_TYPES ? (latest as MoodType) : 'calm')

  const counts: Record<string, number> = {}
  for (const mood of todayMoods ?? []) {
    counts[mood.mood_type] = (counts[mood.mood_type] || 0) + 1
  }

  const handleSave = () => {
    if (!user) return
    addMood.mutate(
      {
        user_id: user.id,
        mood_type: selected,
        emoji: MOOD_TYPES[selected].emoji,
        intensity,
        notes: '',
      },
      { onSuccess: () => setIntensity(DEFAULT_INTENSITY) }
    )
  }

  if (loading) return <PageLoading />

  if (!user) {
    return (
      <>
        <HeroSection />
        <FeaturesSection />
      </>
    )
  }

  return (
    <AppShell
      user={user}
      loading={loading}
      mood={selected}
      title={`Nasıl hissediyorsun${user.name ? `, ${user.name}` : ''}?`}
    >
      <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <div className="flex flex-col items-center text-center">
          <div className="flex size-56 items-center justify-center sm:size-80">
            <div
              className="size-full transition-transform duration-300"
              style={{ transform: `scale(${0.6 + intensity * 0.04})` }}
            >
              <MoodCharacter key={selected} type={selected} className="size-full animate-mood-in" />
            </div>
          </div>
          <p className="mt-2 font-display text-4xl font-semibold tracking-tight" aria-live="polite">
            {MOOD_TYPES[selected].label}
          </p>
        </div>

        <div className="rounded-3xl bg-card p-5 sm:p-7">
          <MoodPicker
            value={selected}
            counts={counts}
            onChange={(mood) => {
              setPicked(mood)
              addMood.reset()
            }}
          />

          <label htmlFor="intensity" className="mt-6 flex items-baseline justify-between font-medium">
            Ne kadar yoğun?
            <span className="font-display text-2xl font-semibold tabular-nums">
              {intensity}
              <span className="text-base font-normal text-muted-foreground">/10</span>
            </span>
          </label>
          <input
            id="intensity"
            type="range"
            min="1"
            max="10"
            value={intensity}
            onChange={(e) => setIntensity(Number(e.target.value))}
            className="mt-3 w-full"
          />

          <Button size="lg" className="mt-6 w-full" onClick={handleSave} disabled={addMood.isPending}>
            {addMood.isPending ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
          <p className="mt-3 min-h-5 text-center text-sm" role="status">
            {addMood.isSuccess && <span className="text-primary">{getMood(addMood.variables.mood_type).label} kaydedildi.</span>}
            {addMood.isError && (
              <span className="text-destructive">
                Ruh hali kaydedilemedi: {addMood.error.message || 'Bilinmeyen hata'}
              </span>
            )}
          </p>
        </div>
      </div>

      {todayMoods && todayMoods.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl font-semibold">Bugünkü yolculuğun</h2>
          <ol className="flex gap-3 overflow-x-auto pb-2">
            {[...todayMoods].reverse().map((mood) => (
              <li key={mood.id} className="flex w-28 shrink-0 flex-col items-center gap-1 rounded-2xl bg-card px-2 py-4 text-sm">
                <MoodCharacter type={mood.mood_type} className="mb-1 size-14" />
                <span className="font-medium">{getMood(mood.mood_type).label}</span>
                <time dateTime={mood.created_at} className="text-muted-foreground tabular-nums">
                  {new Date(mood.created_at).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
                </time>
              </li>
            ))}
          </ol>
        </section>
      )}
    </AppShell>
  )
}
