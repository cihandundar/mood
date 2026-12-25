'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LiveCharacter } from '@/components/live-character'
import { Logo } from '@/components/logo'
import { MoodPit, type PitItem } from '@/components/mood-pit'
import { Button } from '@/components/ui/button'
import { MOOD_TYPES, type MoodType } from '@/lib/hooks/useMood'

const TIPS: Record<MoodType, string> = {
  happy: 'Bugün minnettar olduğun 3 şeyi yaz.',
  excited: '5 saniye nefes al, 5 saniye tut, 5 saniye ver.',
  calm: 'Bu sakinliği koruyan şeyi fark etmeye çalış.',
  sad: 'Kendine nazik davran, sevdiğin bir şeye zaman ayır.',
  angry: 'Kısa bir egzersiz yap ya da hissettiğini yaz.',
  stressed: 'Omuzlarını 5 saniye sık, sonra bırak.',
  tired: 'Dinlenmeye izin ver, kısa bir şekerleme yap.',
  neutral: 'Nötr hissetmek de normal.',
}

const PIT_ITEMS: PitItem[] = Array.from({ length: 24 }, (_, i) => {
  const types = Object.keys(MOOD_TYPES)
  return { id: `hero-${i}`, type: types[i % types.length] }
})

type Props = { mood: MoodType; onMoodChange: (mood: MoodType) => void }

export function HeroSection({ mood, onMoodChange }: Props) {
  const [touched, setTouched] = useState(false)

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Logo />
        <Button asChild variant="outline">
          <Link href="/auth/signin">Giriş yap</Link>
        </Button>
      </header>

      <main className="mx-auto grid w-full max-w-6xl flex-1 items-center gap-8 px-4 pt-4 sm:px-6 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <h1 className="text-6xl font-bold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
            {['Her', 'duygunun', 'bir', 'rengi', 'var'].map((word, i) => (
              <span key={word} className="animate-word inline-block" style={{ animationDelay: `${i * 90}ms` }}>
                {word}&nbsp;
              </span>
            ))}
          </h1>
          <p className="animate-rise mt-6 max-w-md text-lg leading-relaxed" style={{ animationDelay: '450ms' }}>
            Nasıl hissettiğini birkaç saniyede kaydet. Günler geçtikçe renkler birikir,
            sen de kendini daha iyi tanırsın.
          </p>
          <div className="animate-rise mt-7" style={{ animationDelay: '550ms' }}>
            <Button asChild size="lg">
              <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
            </Button>
          </div>
        </div>

        <div className="flex flex-col items-center text-center">
          <LiveCharacter type={mood} className="size-52 sm:size-72 lg:size-80" />
          <div key={mood} className="animate-pop mt-4 rounded-3xl bg-card px-6 py-4" aria-live="polite">
            <p className="font-display text-2xl font-bold">{MOOD_TYPES[mood].label}</p>
            <p className="mt-1">{TIPS[mood]}</p>
          </div>
        </div>
      </main>

      <div className="relative mt-6">
        <p className={`pointer-events-none absolute inset-x-0 top-0 z-10 text-center font-medium transition-opacity ${touched ? 'opacity-0' : ''}`}>
          Birini seç ya da tutup fırlat
        </p>
        <MoodPit
          items={PIT_ITEMS}
          size={84}
          className="h-[26rem] sm:h-64"
          onSelect={(type) => {
            setTouched(true)
            onMoodChange(type as MoodType)
          }}
        />
      </div>
    </div>
  )
}
