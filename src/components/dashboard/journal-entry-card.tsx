import { MoodCharacter } from '@/components/mood-character'
import { moodStyle } from '@/components/mood-visuals'
import type { JournalEntry } from '@/lib/hooks/useJournal'
import { getMood } from '@/lib/hooks/useMood'

export function JournalEntryCard({ entry, showDate = false }: { entry: JournalEntry; showDate?: boolean }) {
  const date = new Date(entry.created_at)
  return (
    <article style={moodStyle(entry.mood_type)} className="mood-tint group rounded-3xl p-5 transition-transform duration-300 hover:-translate-y-1.5 hover:-rotate-1">
      <header className="flex items-center gap-3">
        <MoodCharacter type={entry.mood_type} live className="size-12" />
        <div>
          <h3 className="font-semibold leading-tight">{getMood(entry.mood_type).label}</h3>
          <time dateTime={entry.created_at} className="text-sm text-muted-foreground">
            {showDate && `${date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })}, `}
            {date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}
          </time>
        </div>
      </header>
      <p className="mt-4 whitespace-pre-wrap break-words leading-relaxed">{entry.content}</p>
    </article>
  )
}
