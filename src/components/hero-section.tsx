'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { MoodCharacter } from '@/components/mood-character'
import { MoodPicker } from '@/components/mood-picker'
import { moodStyle } from '@/components/mood-visuals'
import type { MoodType } from '@/lib/hooks/useMood'

const TIPS: Record<MoodType, { tip: string; activity: string }> = {
  happy: { tip: 'Bu hissi neyin getirdiğini not et, sonra dönüp bakmak iyi gelir.', activity: 'Bugün minnettar olduğun 3 şeyi yaz.' },
  excited: { tip: 'Heyecanını dengelemek için nefesine odaklan.', activity: '5 saniye al, 5 saniye tut, 5 saniye ver.' },
  calm: { tip: 'Bu sakinliği koruyan şeyleri fark etmeye çalış.', activity: '10 dakika meditasyon yap.' },
  sad: { tip: 'Üzüntünü kabul et ve kendine nazik davran.', activity: 'Sevdiğin bir şeye biraz zaman ayır.' },
  angry: { tip: 'Öfkeni sana iyi gelen bir yolla dışarı çıkar.', activity: 'Kısa bir egzersiz yap ya da hissettiğini yaz.' },
  stressed: { tip: 'Bedenindeki gerginliği fark et ve gevşet.', activity: 'Omuzlarını 5 saniye sık, sonra bırak.' },
  tired: { tip: 'Yorgunluğunu dinle, dinlenmeye izin ver.', activity: 'Kısa bir şekerleme yap.' },
  neutral: { tip: 'Nötr hissetmek de normal.', activity: 'Günlük rutinine kısaca göz at.' },
}

export function HeroSection() {
  const [selected, setSelected] = useState<MoodType>('calm')

  return (
    <div style={moodStyle(selected)} className="mood-tint-strong transition-colors duration-500">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Logo />
        <Button asChild variant="ghost" className="hover:bg-white/60">
          <Link href="/auth/signin">Giriş yap</Link>
        </Button>
      </header>

      <main className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:pb-24 lg:pt-10">
        <div>
          <MoodCharacter key={selected} type={selected} className="mb-6 size-36 animate-mood-in sm:size-44" />
          <h1 className="text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl">
            Her duygunun bir rengi var
          </h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed">
            Nasıl hissettiğini birkaç saniyede kaydet. Günler geçtikçe renkler birikir,
            sen de kendini daha iyi tanırsın.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/auth/signin">Giriş yap</Link>
            </Button>
          </div>
        </div>

        <section aria-labelledby="demo-title" className="rounded-3xl bg-card p-5 sm:p-7">
          <h2 id="demo-title" className="text-xl font-semibold">Şu an nasıl hissediyorsun?</h2>
          <MoodPicker value={selected} onChange={setSelected} className="mt-5" />
          <div className="mood-tint mt-5 min-h-32 rounded-xl p-5 transition-colors duration-500" aria-live="polite">
            <p>{TIPS[selected].tip}</p>
            <p className="mt-3 font-medium">Şunu dene: {TIPS[selected].activity}</p>
          </div>
        </section>
      </main>
    </div>
  )
}
