import { MoodCharacter } from '@/components/mood-character'
import { MoodBreakdown, moodStyle } from '@/components/mood-visuals'
import { getMood } from '@/lib/hooks/useMood'
import type { DailyMoodSummary } from '@/lib/supabase'

function getMoodInsight(dominantMood: string) {
  const insights = {
    happy: 'Bugün keyfin yerinde!',
    excited: 'Bugün heyecanlısın!',
    calm: 'Bugün sakin ve huzurlusun.',
    sad: 'Bugün biraz üzgünsün. Sana destek olacak birini ara.',
    angry: 'Bugün kızgınsın. Derin bir nefes al.',
    stressed: 'Bugün streslisin. Biraz dinlenmeye çalış.',
    tired: 'Bugün yorgunsun. Erken uyumayı düşün.',
    neutral: 'Bugün nötr hissediyorsun.',
  } as const
  return insights[dominantMood as keyof typeof insights] || 'Bugünkü kayıtların aşağıda.'
}

export function DailySummaryCard({ summary }: { summary: DailyMoodSummary }) {
  const mood = getMood(summary.dominant_mood)
  return (
    <section
      style={moodStyle(summary.dominant_mood)}
      className="grid items-center gap-8 rounded-3xl bg-card p-6 sm:p-8 md:grid-cols-[auto_1fr] md:gap-12"
    >
      <MoodCharacter type={summary.dominant_mood} className="mx-auto size-44 sm:size-56" />
      <div>
        <h2 className="text-3xl font-semibold tracking-tight">Bugün en çok {mood.label}</h2>
        <p className="mt-2 text-lg">{getMoodInsight(summary.dominant_mood)}</p>
        <p className="mb-6 mt-2 text-muted-foreground">
          {summary.total_entries} kayıt, ortalama yoğunluk{' '}
          {summary.average_intensity.toLocaleString('tr-TR', { maximumFractionDigits: 1 })}/10
        </p>
        <MoodBreakdown counts={summary.mood_distribution} />
      </div>
    </section>
  )
}
