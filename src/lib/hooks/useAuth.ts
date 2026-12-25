'use client'

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase, type User } from '@/lib/supabase'
import { useEffect, useState } from 'react'

// Auth state
export function useAuth() {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        setUser({
          id: session.user.id,
          email: session.user.email!,
          name: session.user.user_metadata?.name || '',
          created_at: session.user.created_at,
        })
      }
    }).catch((error) => {
      console.error('Session could not be loaded:', error)
    }).finally(() => setLoading(false))

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (session?.user) {
          setUser({
            id: session.user.id,
            email: session.user.email!,
            name: session.user.user_metadata?.name || '',
            created_at: session.user.created_at,
          })
        } else {
          setUser(null)
        }
        setLoading(false)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  return { user, loading }
}

// Sign up
export function useSignUp() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ email, password, name }: { email: string; password: string; name: string }) => {
      const credentials = { email: email.trim().toLowerCase(), password }
      const { data, error } = await supabase.auth.signUp({
        ...credentials,
        options: { data: { name: name.trim() } },
      })

      if (error) {
        // Kullanıcı zaten varsa aynı bilgilerle giriş yapmayı dene
        if (error.message.includes('already registered') || error.message.includes('already exists')) {
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword(credentials)
          if (!signInError) return signInData
        }
        throw error
      }

      // Email doğrulaması açıksa data.session null döner
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] })
    },
  })
}

// Sign in
export function useSignIn() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      
      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['auth'] })
    },
  })
}

// Sign out
export function useSignOut() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.clear() // Clear all cached data
      // Çıkış sonrası ana sayfaya yönlendir
      if (typeof window !== 'undefined') {
        window.location.href = '/'
      }
    },
  })
}
