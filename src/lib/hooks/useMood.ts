'use client'

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase, type MoodEntry } from '@/lib/supabase'
import { getDateKey, getDayRange, parseDateKey } from '@/lib/date'

// Mood types and emojis
export const MOOD_TYPES = {
  happy: { emoji: '😊', label: 'Mutlu', color: '#f2a600', accent: '#ff7fa5' },
  excited: { emoji: '🤩', label: 'Heyecanlı', color: '#f47230', accent: '#ffd23f' },
  calm: { emoji: '😌', label: 'Sakin', color: '#00b894', accent: '#5fb8ff' },
  sad: { emoji: '😢', label: 'Üzgün', color: '#257de0', accent: '#9a86ff' },
  angry: { emoji: '😠', label: 'Kızgın', color: '#ec4647', accent: '#ffa63d' },
  stressed: { emoji: '😰', label: 'Stresli', color: '#6a4ce2', accent: '#ff74c4' },
  tired: { emoji: '😴', label: 'Yorgun', color: '#ee7fac', accent: '#ab8cff' },
  neutral: { emoji: '😐', label: 'Nötr', color: '#8b9691', accent: '#b7c9d6' },
} as const

export type MoodType = keyof typeof MOOD_TYPES

// Segment order for stacked mood bars. Neighbouring colors in this order stay
// distinguishable for color-blind readers, so keep it when adding moods.
export const MOOD_BAR_ORDER: MoodType[] = [
  'sad', 'excited', 'calm', 'happy', 'tired', 'stressed', 'angry', 'neutral',
]

// Most frequent mood; expects at least one entry.
export function getDominantMood(counts: Record<string, number>): string {
  return Object.entries(counts).reduce((a, b) => (b[1] > a[1] ? b : a))[0]
}

const UNKNOWN_MOOD = { emoji: '😐', label: 'Bilinmiyor', color: '#8b9691', accent: '#b7c9d6' }

export function getMood(type: string): { emoji: string; label: string; color: string; accent: string } {
  return MOOD_TYPES[type as MoodType] ?? UNKNOWN_MOOD
}

// Add mood entry
export function useAddMood() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async (data: Omit<MoodEntry, 'id' | 'created_at'>) => {
      // Her seferinde yeni kayıt oluştur
      const { data: newMood, error: insertError } = await supabase
        .from('mood_entries')
        .insert([data])
        .select()
        .single()
      
      if (insertError) {
        console.error('Error inserting mood:', insertError)
        throw insertError
      }
      
      return newMood
    },
    onSuccess: () => {
      // Invalidate and refetch mood data
      queryClient.invalidateQueries({ queryKey: ['moods'] })
      queryClient.invalidateQueries({ queryKey: ['daily-summary'] })
      queryClient.invalidateQueries({ queryKey: ['mood-history'] })
      queryClient.invalidateQueries({ queryKey: ['mood-summary'] })
    },
  })
}

// Save check-in data by appending JSON into notes field of today's last mood entry
export function useSaveCheckIn() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (args: { userId: string; data: Record<string, unknown> }) => {
      const { userId, data } = args
      const { start, end } = getDayRange(getTodayDate())
      const { data: latest, error: fetchError } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle()

      if (fetchError) throw fetchError
      if (!latest) {
        throw new Error('Check‑in kaydetmek için önce bugünkü ruh halini kaydet.')
      }

      const checkIn = JSON.stringify({ ...data, timestamp: new Date().toISOString() })

      const existingNotes = typeof latest.notes === 'string' ? latest.notes : ''
      const appended = existingNotes
        ? `${existingNotes}\ncheckin: ${checkIn}`
        : `checkin: ${checkIn}`

      const { data: updated, error: updateError } = await supabase
        .from('mood_entries')
        .update({ notes: appended })
        .eq('id', latest.id)
        .select()
        .single()

      if (updateError) throw updateError
      return updated
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['moods'] })
      queryClient.invalidateQueries({ queryKey: ['mood-history'] })
      queryClient.invalidateQueries({ queryKey: ['mood-summary'] })
    },
  })
}

// Get today's mood entries
export function useTodayMoods(userId: string) {
  const today = getTodayDate()
  
  return useQuery({
    queryKey: ['moods', userId, today],
    queryFn: async () => {
      const { start, end } = getDayRange(today)
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    },
    enabled: !!userId,
  })
}

// Get daily mood summary
export function useDailySummary(userId: string, date: string) {
  return useQuery({
    queryKey: ['daily-summary', userId, date],
    queryFn: async () => {
      const { start, end } = getDayRange(date)
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', start)
        .lt('created_at', end)
      
      if (error) throw error
      
      if (!data || data.length === 0) return null
      
      // Calculate summary
      const moodCounts: Record<string, number> = {}
      let totalIntensity = 0
      
      data.forEach(entry => {
        moodCounts[entry.mood_type] = (moodCounts[entry.mood_type] || 0) + 1
        totalIntensity += entry.intensity
      })
      
      const dominantMood = Object.entries(moodCounts).reduce((a, b) => 
        moodCounts[a[0]] > moodCounts[b[0]] ? a : b
      )[0]
      
      return {
        date,
        total_entries: data.length,
        mood_distribution: moodCounts,
        dominant_mood: dominantMood,
        average_intensity: totalIntensity / data.length,
      }
    },
    enabled: !!userId && !!date,
  })
}

// Get mood history
export function useMoodHistory(userId: string, days: number = 7) {
  return useQuery({
    queryKey: ['mood-history', userId, days],
    queryFn: async () => {
      const startDate = new Date()
      startDate.setDate(startDate.getDate() - days)
      
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', startDate.toISOString())
        .order('created_at', { ascending: false })
      
      if (error) throw error
      return data
    },
    enabled: !!userId,
  })
}

// Get mood entries for a specific date
export function useMoodsByDate(userId: string, date: string) {
  return useQuery({
    queryKey: ['moods', 'by-date', userId, date],
    queryFn: async () => {
      if (!userId || !date) return []
      const { start, end } = getDayRange(date)
      
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at', { ascending: true })
      
      if (error) {
        console.error('Error fetching moods by date:', error)
        throw error
      }
      
      return data || []
    },
    enabled: !!userId && !!date,
  })
}

// Get mood summary for a specific date
export function useMoodSummaryByDate(userId: string, date: string) {
  return useQuery({
    queryKey: ['mood-summary', userId, date],
    queryFn: async () => {
      if (!userId || !date) return null
      const { start, end } = getDayRange(date)
      
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .gte('created_at', start)
        .lt('created_at', end)
        .order('created_at', { ascending: true })
      
      if (error) {
        console.error('Error fetching mood summary:', error)
        throw error
      }
      
      if (!data || data.length === 0) return null
      
      // Mood sayılarını hesapla
      const moodCounts: Record<string, number> = {}
      data.forEach(mood => {
        moodCounts[mood.mood_type] = (moodCounts[mood.mood_type] || 0) + 1
      })
      
      // En çok seçilen mood'u bul
      const mostFrequentMood = Object.entries(moodCounts).reduce((a, b) => 
        moodCounts[a[0]] > moodCounts[b[0]] ? a : b
      )
      
      return {
        date,
        totalMoods: data.length,
        moodCounts,
        mostFrequentMood: mostFrequentMood[0],
        mostFrequentCount: mostFrequentMood[1],
        moods: data
      }
    },
    enabled: !!userId && !!date,
  })
}

// Mood counts per day and days with a journal note, for one calendar month
export function useMonthEntries(userId: string, year: number, monthIndex: number) {
  return useQuery({
    queryKey: ['mood-history', 'month', userId, year, monthIndex],
    queryFn: async () => {
      const start = new Date(year, monthIndex, 1).toISOString()
      const end = new Date(year, monthIndex + 1, 1).toISOString()

      const [moods, notes] = await Promise.all([
        supabase
          .from('mood_entries')
          .select('mood_type, created_at')
          .eq('user_id', userId)
          .gte('created_at', start)
          .lt('created_at', end),
        supabase
          .from('journal_entries')
          .select('created_at')
          .eq('user_id', userId)
          .gte('created_at', start)
          .lt('created_at', end),
      ])
      if (moods.error) throw moods.error
      if (notes.error) throw notes.error

      const days: Record<string, Record<string, number>> = {}
      const totals: Record<string, number> = {}
      for (const { mood_type, created_at } of moods.data) {
        const day = (days[getDateKey(new Date(created_at))] ??= {})
        day[mood_type] = (day[mood_type] || 0) + 1
        totals[mood_type] = (totals[mood_type] || 0) + 1
      }
      const noteDays = new Set(notes.data.map((note) => getDateKey(new Date(note.created_at))))
      return { days, totals, noteDays }
    },
    enabled: !!userId,
  })
}

// Utility function to get today's date in YYYY-MM-DD format
export function getTodayDate(): string {
  return getDateKey(new Date())
}

// Utility function to get yesterday's date
export function getYesterdayDate(): string {
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  return getDateKey(yesterday)
}

// Utility function to format date for display
export function formatDateForDisplay(dateString: string): string {
  const date = parseDateKey(dateString)
  return date.toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}
