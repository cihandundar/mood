"use client"

import { useMemo, useState } from 'react'
import { AppShell } from '@/components/app-shell'
import { JournalEntryCard } from '@/components/dashboard/journal-entry-card'
import { JournalModal } from '@/components/dashboard/journal-modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/lib/hooks/useAuth'
import { useJournalList } from '@/lib/hooks/useJournal'
import { MOOD_TYPES } from '@/lib/hooks/useMood'

export default function JournalPage() {
  const { user, loading } = useAuth()
  const [query, setQuery] = useState('')
  const [moodFilter, setMoodFilter] = useState('')
  const [isWriting, setIsWriting] = useState(false)
  const { data: journals, isLoading, isError } = useJournalList(user?.id || '', 100)

  const filtered = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('tr-TR')
    return (journals ?? []).filter(
      (j) =>
        j.content.toLocaleLowerCase('tr-TR').includes(needle) &&
        (moodFilter === '' || j.mood_type === moodFilter)
    )
  }, [journals, query, moodFilter])

  return (
    <AppShell
      user={user}
      loading={loading}
      title="Günlük"
      description="Yazdığın son 100 not."
      actions={<Button onClick={() => setIsWriting(true)}>Yeni not yaz</Button>}
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <Input
          type="search"
          aria-label="Notlarda ara"
          className="min-w-56 flex-1"
          placeholder="Notlarda ara"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select
          aria-label="Duyguya göre filtrele"
          className="h-11 rounded-lg border border-input bg-card px-3 text-sm"
          value={moodFilter}
          onChange={(e) => setMoodFilter(e.target.value)}
        >
          <option value="">Tüm duygular</option>
          {Object.entries(MOOD_TYPES).map(([key, mood]) => (
            <option key={key} value={key}>{mood.label}</option>
          ))}
        </select>
      </div>

      {filtered.length > 0 ? (
        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((j) => <JournalEntryCard key={j.id} entry={j} showDate />)}
        </div>
      ) : (
        <p className="rounded-3xl bg-card px-6 py-12 text-center text-muted-foreground">
          {isLoading
            ? 'Yükleniyor...'
            : isError
              ? 'Notlar yüklenemedi. Lütfen tekrar dene.'
              : journals?.length
                ? 'Bu aramayla eşleşen not yok.'
                : 'Henüz not yazmadın. İlk notunu "Yeni not yaz" ile ekle.'}
        </p>
      )}

      {user && <JournalModal userId={user.id} open={isWriting} onClose={() => setIsWriting(false)} />}
    </AppShell>
  )
}
