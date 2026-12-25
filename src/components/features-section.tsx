import Link from 'next/link'
import { MoodForm } from '@/components/mood-form'
import { MoodBar, moodStyle } from '@/components/mood-visuals'
import { Tilt } from '@/components/tilt'
import { Button } from '@/components/ui/button'

const SAMPLE_WEEK: { day: string; counts: Record<string, number> }[] = [
  { day: 'Pzt', counts: { stressed: 3, tired: 1 } },
  { day: 'Sal', counts: { stressed: 1, neutral: 2, calm: 1 } },
  { day: 'Çar', counts: { calm: 3, happy: 1 } },
  { day: 'Per', counts: { sad: 1, tired: 2 } },
  { day: 'Cum', counts: { excited: 2, happy: 2 } },
  { day: 'Cmt', counts: { happy: 3, calm: 2 } },
  { day: 'Paz', counts: { calm: 4 } },
]

const FEATURES = [
  { mood: 'happy', title: 'Duygunu seç', description: 'Sekiz duygudan birini ve yoğunluğunu seç. Gün içinde istediğin kadar kayıt yap.' },
  { mood: 'stressed', title: 'Kısa check‑in', description: 'Stres, enerji ve uyku süreni üç adımda ekle.' },
  { mood: 'calm', title: 'Hatıra günlüğü', description: 'O gün olanları yaz, sonra kelimeye ya da duyguya göre ara.' },
  { mood: 'excited', title: 'İçgörüler', description: 'Yoğunluğunu ve duygu dağılımını 7 günden 1 yıla kadar incele.' },
]

export function FeaturesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-24 sm:px-8 lg:py-32">
      <div className="grid gap-4 md:grid-cols-2">
        {FEATURES.map((feature) => (
          <div key={feature.title} className="reveal">
            <Tilt style={moodStyle(feature.mood)} className="mood-tint flex h-full flex-col justify-between gap-10 rounded-3xl p-7 sm:p-9">
              <MoodForm type={feature.mood} live className="-ml-2 size-28 translate-z-16 sm:size-36" />
              <div className="translate-z-8">
                <h2 className="text-2xl font-medium tracking-tight">{feature.title}</h2>
                <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">{feature.description}</p>
              </div>
            </Tilt>
          </div>
        ))}
      </div>

      <div className="mt-28 grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
        <div className="reveal">
          <h2 className="text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Haftana tek bakışta bak</h2>
          <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
            Her gün, kaydettiğin duyguların renklerinden oluşan bir şeride dönüşür.
          </p>
        </div>
        <figure>
          <div className="space-y-3">
            {SAMPLE_WEEK.map(({ day, counts }) => (
              <div key={day} className="flex items-center gap-4">
                <span className="w-9 shrink-0 text-sm text-muted-foreground">{day}</span>
                <MoodBar counts={counts} className="reveal-grow h-8 rounded-lg" />
              </div>
            ))}
          </div>
          <figcaption className="mt-4 text-sm text-muted-foreground">Örnek hafta</figcaption>
        </figure>
      </div>

      <div className="reveal mt-32 flex flex-col items-center gap-8 text-center">
        <h2 className="text-4xl font-medium tracking-[-0.04em] sm:text-7xl">Bugün nasıl hissediyorsun?</h2>
        <Button asChild size="lg">
          <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
        </Button>
      </div>
    </section>
  )
}
