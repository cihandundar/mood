'use client'

import { useState } from 'react'
import { MoodForm } from '@/components/mood-form'
import { moodStyle } from '@/components/mood-visuals'
import { getMood, type MoodType } from '@/lib/hooks/useMood'
import { cn } from '@/lib/utils'

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

const DAYS: MoodType[] = [
  'stressed', 'tired', 'neutral', 'calm', 'happy', 'excited', 'calm',
  'neutral', 'stressed', 'angry', 'tired', 'calm', 'happy', 'happy',
  'sad', 'sad', 'neutral', 'calm', 'excited', 'happy', 'calm',
  'tired', 'stressed', 'calm', 'happy', 'happy', 'excited', 'calm',
]

const NOTES: Record<MoodType, string> = {
  happy: 'Akşam arkadaşlarla uzun bir sofra kurduk.',
  excited: 'Yeni projeye başladım, uyku tutmadı.',
  calm: 'Telefonu kapatıp sahilde yürüdüm.',
  sad: 'Eski fotoğraflara baktım. Özlemişim.',
  angry: 'Toplantıda sözüm kesildi, içimde kaldı.',
  stressed: 'Teslim tarihi yaklaşıyor, liste uzuyor.',
  tired: 'Az uyudum, günü zor bitirdim.',
  neutral: 'Sıradan bir gündü.',
}

// Made-up month that visitors can browse before signing up.
export function SampleMonth() {
  const [selected, setSelected] = useState(11)
  const mood = DAYS[selected]

  return (
    <section className="mt-28">
      <div className="reveal max-w-2xl">
        <h2 className="text-4xl font-medium tracking-[-0.035em] sm:text-5xl">Ayın bir manzaraya dönüşsün</h2>
        <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
          Takvimde her gün, o gün en çok hissettiğin duygunun biçimini alır. Bir güne dokun, notunu gör.
        </p>
      </div>

      <div className="mt-10 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="rounded-3xl bg-card p-4 sm:p-7">
          <div className="grid grid-cols-7 gap-1 sm:gap-2">
            {WEEKDAYS.map((day) => (
              <span key={day} className="pb-1 text-center text-xs text-muted-foreground sm:text-sm">{day}</span>
            ))}
            {DAYS.map((type, i) => (
              <button
                key={i}
                type="button"
                aria-label={`${i + 1}. gün, ${getMood(type).label}`}
                aria-pressed={selected === i}
                onClick={() => setSelected(i)}
                className={cn(
                  'group flex flex-col items-center rounded-2xl py-1.5 transition-colors hover:bg-muted',
                  selected === i && 'bg-white/15'
                )}
              >
                <MoodForm type={type} className="size-9 transition-transform duration-300 group-hover:scale-115 sm:size-14" />
                <span className="text-xs leading-5 tabular-nums text-muted-foreground">{i + 1}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted-foreground">Örnek kayıtlar</p>
        </div>

        <div style={moodStyle(mood)} className="mood-tint flex flex-col justify-between gap-6 rounded-3xl p-7 sm:p-9" aria-live="polite">
          <MoodForm key={selected} type={mood} className="animate-mood-in mx-auto size-40 sm:size-52" />
          <div>
            <p className="text-sm text-muted-foreground">{selected + 1}. gün</p>
            <p className="mt-1 text-3xl font-medium tracking-tight">{getMood(mood).label}</p>
            <p className="mt-3 min-h-14 text-lg leading-relaxed">{NOTES[mood]}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
