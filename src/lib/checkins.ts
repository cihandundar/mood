import type { MoodEntry } from '@/lib/supabase'

export type CheckIn = {
  timestamp: string
  stressLevel?: number
  energyLevel?: number
  sleepHours?: number
}

const PREFIX = 'checkin:'

// Check-ins are stored as "checkin: {json}" lines in the notes of mood entries.
export function parseCheckIns(moods: MoodEntry[] | null | undefined): CheckIn[] {
  const items: CheckIn[] = []
  for (const mood of moods ?? []) {
    for (const line of (mood.notes ?? '').split('\n')) {
      const trimmed = line.trim()
      if (!trimmed.startsWith(PREFIX)) continue
      try {
        items.push({ timestamp: mood.created_at, ...JSON.parse(trimmed.slice(PREFIX.length)) })
      } catch {
        // ignore malformed lines
      }
    }
  }
  return items.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
}
