import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { BreathingSection } from '@/components/breathing-section'
import { Logo } from '@/components/logo'
import { MoodForm } from '@/components/mood-form'
import { MoodBar, moodStyle } from '@/components/mood-visuals'
import { SampleMonth } from '@/components/sample-month'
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

const QUESTIONS = [
  {
    question: 'Günde kaç kayıt yapabilirim?',
    answer: 'Sınır yok. Gün içinde duygun değiştikçe yeni kayıt ekleyebilirsin; takvim o gün en çok hissettiğin duyguyu gösterir.',
  },
  {
    question: 'Eski notlarımı nasıl bulurum?',
    answer: 'Günlük sayfasında notlarını kelimeye ya da duyguya göre arayabilir, takvimden bir güne dokunup o günün kayıtlarını açabilirsin.',
  },
  {
    question: 'Doğa seslerini nereden açarım?',
    answer: 'Sağ alttaki ses düğmesinden. Orman, yağmur, nehir, rüzgar ve dalga sesleri var; ses seviyesini de oradan ayarlarsın.',
  },
  {
    question: 'Terapinin yerini tutar mı?',
    answer: 'Hayır. Mood Tracker kendini gözlemlemene yardım eder, tanı ya da tedavi sunmaz. Zorlanıyorsan bir uzmana başvur, acil durumda 112’yi ara.',
  },
]

export function FeaturesSection() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-24 sm:px-8 lg:pt-32">
      <section id="ozellikler" aria-label="Özellikler" className="grid scroll-mt-8 gap-4 md:grid-cols-2">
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
      </section>

      <BreathingSection />
      <SampleMonth />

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

      <section id="sorular" className="mt-28 grid scroll-mt-8 gap-8 lg:grid-cols-[1fr_1.4fr]">
        <h2 className="reveal text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Merak edilenler</h2>
        <div className="divide-y border-y">
          {QUESTIONS.map(({ question, answer }) => (
            <details key={question} name="sorular" className="group">
              <summary className="flex list-none items-center justify-between gap-4 py-5 text-lg font-medium [&::-webkit-details-marker]:hidden">
                {question}
                <ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform duration-300 group-open:rotate-180" aria-hidden="true" />
              </summary>
              <p className="max-w-xl pb-6 leading-relaxed text-muted-foreground">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="reveal mt-32 flex flex-col items-center gap-8 text-center">
        <h2 className="text-4xl font-medium tracking-[-0.04em] sm:text-7xl">Bugün nasıl hissediyorsun?</h2>
        <Button asChild size="lg">
          <Link href="/auth/signup">Ücretsiz kayıt ol</Link>
        </Button>
      </div>

      <footer className="mt-32 flex flex-wrap items-center justify-between gap-x-8 gap-y-4 border-t py-8 pr-16">
        <Logo />
        <nav aria-label="Alt menü" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          <a href="#ozellikler" className="hover:text-foreground">Özellikler</a>
          <a href="#nefes" className="hover:text-foreground">Nefes</a>
          <a href="#sorular" className="hover:text-foreground">Sorular</a>
          <Link href="/auth/signin" className="hover:text-foreground">Giriş yap</Link>
        </nav>
      </footer>
    </div>
  )
}
