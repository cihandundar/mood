import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { MoodBar } from '@/components/mood-visuals'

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
  { title: 'Ruh hali kaydı', description: 'Sekiz duygudan birini ve yoğunluğunu seç. Gün içinde istediğin kadar kayıt yap.' },
  { title: 'Kısa check‑in', description: 'Stres, enerji ve uyku süreni üç adımda ekle.' },
  { title: 'Hatıra günlüğü', description: 'O gün olanları yaz, sonra kelimeye ya da duyguya göre ara.' },
  { title: 'İçgörüler', description: 'Ortalama yoğunluğunu ve duygu dağılımını 7 günden 1 yıla kadar incele.' },
]

export function FeaturesSection() {
  return (
    <>
      <section className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-28">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Haftana tek bakışta bak</h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted-foreground">
            Her gün, kaydettiğin duyguların renklerinden oluşan bir şeride dönüşür.
          </p>
          <figure className="mt-8 rounded-2xl border bg-card p-6">
            <div className="space-y-3">
              {SAMPLE_WEEK.map(({ day, counts }) => (
                <div key={day} className="flex items-center gap-4">
                  <span className="w-9 shrink-0 text-sm text-muted-foreground">{day}</span>
                  <MoodBar counts={counts} className="h-5" />
                </div>
              ))}
            </div>
            <figcaption className="mt-4 text-sm text-muted-foreground">Örnek hafta</figcaption>
          </figure>
        </div>

        <dl className="divide-y self-center">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="py-6">
              <dt className="font-display text-xl font-semibold">{feature.title}</dt>
              <dd className="mt-1.5 leading-relaxed text-muted-foreground">{feature.description}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center">
          <h2 className="text-3xl font-semibold tracking-tight">İlk rengini bugün ekle</h2>
          <Button asChild size="lg" variant="secondary">
            <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
          </Button>
        </div>
      </section>
    </>
  )
}
