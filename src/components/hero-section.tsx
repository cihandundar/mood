'use client'

import Link from 'next/link'
import { Logo } from '@/components/logo'
import { MoodField } from '@/components/mood-field'
import { MoodForm } from '@/components/mood-form'
import { MoodOrb } from '@/components/mood-orb'
import { Button } from '@/components/ui/button'
import { MOOD_TYPES, type MoodType } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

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

const MOODS = Object.keys(MOOD_TYPES) as MoodType[]
const FIELD_ITEMS = Array.from({ length: 26 }, (_, i) => ({ id: `hero-${i}`, type: MOODS[i % MOODS.length] }))

type Props = { mood: MoodType; onMoodChange: (mood: MoodType) => void }

export function HeroSection({ mood, onMoodChange }: Props) {
  return (
    <>
      <div className="flex min-h-dvh flex-col">
        <header className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-5 sm:px-8">
          <Logo />
          <nav aria-label="Ana menü" className="hidden gap-8 text-sm text-muted-foreground md:flex">
            <a href="#ozellikler" className="transition-colors hover:text-foreground">Özellikler</a>
            <a href="#nefes" className="transition-colors hover:text-foreground">Nefes</a>
            <a href="#sorular" className="transition-colors hover:text-foreground">Sorular</a>
          </nav>
          <Button asChild variant="outline">
            <Link href="/auth/signin">Giriş yap</Link>
          </Button>
        </header>

        <main className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-2 px-4 pb-10 sm:px-8 lg:grid-cols-[1fr_1.1fr]">
          <div className="relative z-10">
            <h1 className="animate-rise text-5xl font-medium leading-[1.02] tracking-[-0.045em] sm:text-7xl xl:text-[5.5rem]">
              Duygularına<br />biçim ver
            </h1>
            <p className="animate-rise mt-6 max-w-md text-lg leading-relaxed text-muted-foreground" style={{ animationDelay: '120ms' }}>
              Nasıl hissettiğini birkaç saniyede kaydet. Günler geçtikçe kendi örüntünü gör,
              kendini daha iyi tanı.
            </p>
            <div className="animate-rise mt-8" style={{ animationDelay: '220ms' }}>
              <Button asChild size="lg">
                <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <MoodOrb type={mood} className="aspect-square w-full max-w-[19rem] cursor-pointer sm:max-w-[30rem] lg:max-w-[34rem]" />
            <div className="min-h-16 text-center" aria-live="polite">
              <div key={mood} className="animate-rise">
                <p className="text-2xl font-medium tracking-tight">{MOOD_TYPES[mood].label}</p>
                <p className="mt-1 text-muted-foreground">{TIPS[mood]}</p>
              </div>
            </div>
            <div role="group" aria-label="Bir duygu seç" className="mt-5 grid grid-cols-8 gap-0.5 rounded-full bg-card p-1.5 sm:gap-1">
              {MOODS.map((key) => (
                <button
                  key={key}
                  type="button"
                  aria-label={MOOD_TYPES[key].label}
                  title={MOOD_TYPES[key].label}
                  aria-pressed={mood === key}
                  onClick={() => onMoodChange(key)}
                  className={cn(
                    'rounded-full p-1 transition-[background-color,transform] duration-300 hover:-translate-y-1 sm:p-1.5',
                    mood === key && 'bg-white/15'
                  )}
                >
                  <MoodForm type={key} className="size-8 sm:size-10" />
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>

      <section className="relative">
        <div className="mx-auto max-w-7xl px-4 pt-16 sm:px-8">
          <h2 className="reveal max-w-2xl text-4xl font-medium tracking-[-0.035em] sm:text-6xl">
            Hepsi sana ait. Hepsi geçici.
          </h2>
          <p className="reveal mt-4 max-w-md text-lg text-muted-foreground">
            Tut, fırlat, birbirine çarptır. Dokunduğun duygu yukarıda biçim alır.
          </p>
        </div>
        <MoodField items={FIELD_ITEMS} onSelect={(type) => onMoodChange(type as MoodType)} className="h-[30rem] sm:h-[26rem]" />
      </section>
    </>
  )
}
