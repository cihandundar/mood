'use client'

import { useState } from 'react'
import { MoodOrb } from '@/components/mood-orb'
import { Logo } from '@/components/logo'
import { MoodBackdrop } from '@/components/mood-backdrop'
import { moodStyle } from '@/components/mood-visuals'

type Props = { title: string; description: string; footer: React.ReactNode; children: React.ReactNode }

export function AuthLayout({ title, description, footer, children }: Props) {
  // The form closes into a solid block while a password is typed.
  const [typingPassword, setTypingPassword] = useState(false)
  const mood = typingPassword ? 'neutral' : 'calm'

  return (
    <div style={moodStyle(mood)} className="mood-scene flex min-h-dvh flex-col px-4 py-5 sm:px-6">
      <MoodBackdrop type={mood} />
      <div className="mx-auto w-full max-w-6xl"><Logo /></div>
      <main
        className="mx-auto my-auto w-full max-w-md py-8"
        onFocusCapture={(e) => setTypingPassword(e.target instanceof HTMLInputElement && e.target.type === 'password')}
        onBlurCapture={() => setTypingPassword(false)}
      >
        <MoodOrb type={mood} className="relative z-10 mx-auto -mb-10 size-52" />
        <div className="animate-rise rounded-3xl bg-card p-6 pt-12 sm:p-8 sm:pt-12">
          <h1 className="text-center text-3xl font-medium tracking-tight">{title}</h1>
          <p className="mb-7 mt-2 text-center text-muted-foreground">{description}</p>
          {children}
          <p className="mt-6 text-center text-sm text-muted-foreground">{footer}</p>
        </div>
      </main>
    </div>
  )
}
