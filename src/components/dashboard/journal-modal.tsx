"use client"

import { useState } from 'react'
import { Modal } from '@/components/modal'
import { MoodPicker } from '@/components/mood-picker'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useAddJournal } from '@/lib/hooks/useJournal'
import type { MoodType } from '@/lib/hooks/useMood'

type Props = {
  userId: string
  open: boolean
  onClose: () => void
}

// Stays mounted while closed so an unfinished note is not lost.
export function JournalModal({ userId, open, onClose }: Props) {
  const addJournal = useAddJournal()
  const [mood, setMood] = useState<MoodType>('neutral')
  const [text, setText] = useState('')

  if (!open) return null

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const content = text.trim()
    if (!userId || !content) return
    addJournal.mutate(
      { user_id: userId, mood_type: mood, content },
      {
        onSuccess: () => {
          setText('')
          setMood('neutral')
          onClose()
        },
      }
    )
  }

  return (
    <Modal title="Günlüğe yaz" onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <MoodPicker value={mood} onChange={setMood} />
        <div className="space-y-2">
          <Label htmlFor="journal-text">Bugün neler hissediyorsun?</Label>
          <Textarea
            id="journal-text"
            className="min-h-36"
            placeholder="Aklından geçenleri yaz"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        {addJournal.isError && (
          <p className="text-sm text-destructive" role="alert">Günlük kaydedilemedi. Lütfen tekrar dene.</p>
        )}
        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={onClose}>Vazgeç</Button>
          <Button type="submit" disabled={addJournal.isPending || !text.trim()}>
            {addJournal.isPending ? 'Kaydediliyor...' : 'Kaydet'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
