'use client'

import { useMemo, useState } from 'react'
import { useAuth } from '@/lib/hooks/useAuth'
import { getMood, useAddMood, useTodayMoods, MOOD_TYPES, type MoodType } from '@/lib/hooks/useMood'
import { AppShell } from '@/components/app-shell'
import { FeaturesSection } from '@/components/features-section'
import { HeroSection } from '@/components/hero-section'
import { LiveCharacter } from '@/components/live-character'
import { MoodBackdrop } from '@/components/mood-backdrop'
import { MoodPit } from '@/components/mood-pit'
import { moodStyle } from '@/components/mood-visuals'
import { burst } from '@/lib/burst'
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

  const pitItems = useMemo(
    () => (todayMoods ?? []).slice(0, 40).map((mood) => ({ id: mood.id, type: mood.mood_type })),
    [todayMoods]
  )

  const handleSave = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!user) return
    const box = e.currentTarget.getBoundingClientRect()
    addMood.mutate(
      {
        user_id: user.id,
        mood_type: selected,
        emoji: MOOD_TYPES[selected].emoji,
        intensity,
        notes: '',
      },
      {
        onSuccess: () => {
          burst(box.left + box.width / 2, box.top, selected)
          setIntensity(DEFAULT_INTENSITY)
        },
      }
    )
  }

  if (loading) return <PageLoading />

  if (!user) {
    return (
      <div style={moodStyle(selected)} className="mood-scene">
        <MoodBackdrop type={selected} />
        <HeroSection mood={selected} onMoodChange={setPicked} />
        <FeaturesSection />
      </div>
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
          <div className="flex size-64 items-center justify-center sm:size-96">
            <div
              className="size-full transition-transform duration-500 ease-[cubic-bezier(0.2,1.8,0.4,1)]"
              style={{ transform: `scale(${0.55 + intensity * 0.04})` }}
            >
              <LiveCharacter type={selected} tempo={1.5 - intensity * 0.1} className="size-full" />
            </div>
          </div>
          <p key={selected} className="animate-word font-display text-5xl font-bold tracking-tight sm:text-6xl" aria-live="polite">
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

      {pitItems.length > 0 && (
        <section className="mt-10 rounded-[2rem] bg-card pt-6">
          <h2 className="px-6 text-2xl font-bold">Bugünün kavanozu</h2>
          <p className="px-6 text-muted-foreground">
            Bugün {pitItems.length} duygu biriktirdin. Tutup fırlatabilirsin.
          </p>
          <MoodPit items={pitItems} size={72} className="h-52" />
        </section>
      )}
    </AppShell>
  )
}
