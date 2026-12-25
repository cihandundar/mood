import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { MoodCharacter } from '@/components/mood-character'
import { MoodBar, moodStyle } from '@/components/mood-visuals'
import { MOOD_TYPES } from '@/lib/hooks/useMood'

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
  { mood: 'tired', title: 'Kısa check‑in', description: 'Stres, enerji ve uyku süreni üç adımda ekle.' },
  { mood: 'calm', title: 'Hatıra günlüğü', description: 'O gün olanları yaz, sonra kelimeye ya da duyguya göre ara.' },
  { mood: 'excited', title: 'İçgörüler', description: 'Yoğunluğunu ve duygu dağılımını 7 günden 1 yıla kadar incele.' },
]

export function FeaturesSection() {
  return (
    <div className="relative bg-foreground text-background">
      <div className="overflow-hidden border-b border-white/15 py-5" aria-hidden="true">
        <div className="animate-marquee flex w-max">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex shrink-0">
              {Object.entries(MOOD_TYPES).map(([key, { label }]) => (
                <span key={key} className="mr-10 flex items-center gap-3 font-display text-4xl font-bold">
                  <MoodCharacter type={key} live className="size-12" />
                  {label}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-28">
        <div className="grid gap-4 md:grid-cols-2">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              style={moodStyle(feature.mood)}
              className="reveal group flex items-center gap-5 rounded-[2rem] bg-(--mood) p-6 text-foreground transition-transform duration-300 hover:-rotate-1 hover:scale-[1.02] sm:p-8"
            >
              <span className="rounded-full bg-white/90 p-3 transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110">
                <MoodCharacter type={feature.mood} live className="size-16 sm:size-20" />
              </span>
              <div>
                <h2 className="text-2xl font-bold">{feature.title}</h2>
                <p className="mt-1.5 leading-relaxed">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-20 grid items-center gap-10 lg:grid-cols-[1fr_1.4fr]">
          <div className="reveal">
            <h2 className="text-4xl font-bold tracking-tight sm:text-5xl">Haftana tek bakışta bak</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-white/75">
              Her gün, kaydettiğin duyguların renklerinden oluşan bir şeride dönüşür.
            </p>
          </div>
          <figure>
            <div className="space-y-3">
              {SAMPLE_WEEK.map(({ day, counts }) => (
                <div key={day} className="flex items-center gap-4">
                  <span className="w-9 shrink-0 text-sm text-white/75">{day}</span>
                  <MoodBar counts={counts} className="reveal-grow h-8 rounded-lg" />
                </div>
              ))}
            </div>
            <figcaption className="mt-4 text-sm text-white/75">Örnek hafta</figcaption>
          </figure>
        </div>

        <div className="reveal mt-24 flex flex-col items-center gap-7 text-center">
          <div className="flex -space-x-3">
            {['sad', 'calm', 'happy', 'excited', 'angry'].map((type) => (
              <MoodCharacter key={type} type={type} live className="size-16 sm:size-24" />
            ))}
          </div>
          <h2 className="text-4xl font-bold tracking-tight sm:text-6xl">İlk rengini bugün ekle</h2>
          <Button asChild size="lg" variant="secondary">
            <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
