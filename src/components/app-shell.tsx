'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, CalendarDays, ChartLine, LayoutDashboard, LogOut, Smile } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { PageLoading } from '@/components/page-loading'
import { MoodBackdrop } from '@/components/mood-backdrop'
import { moodStyle } from '@/components/mood-visuals'
import { useTodayMoods } from '@/lib/hooks/useMood'
import { useSignOut } from '@/lib/hooks/useAuth'
import type { User } from '@/lib/supabase'
import { cn } from '@/lib/utils'

const NAV = [
  { href: '/', label: 'Bugün', icon: Smile },
  { href: '/dashboard', label: 'Özet', icon: LayoutDashboard },
  { href: '/history', label: 'Takvim', icon: CalendarDays },
  { href: '/insights', label: 'İçgörüler', icon: ChartLine },
  { href: '/journal', label: 'Günlük', icon: BookOpen },
]

type Props = {
  user: User | null
  loading: boolean
  title: string
  description?: string
  mood?: string // page color; defaults to today's latest mood
  actions?: React.ReactNode
  children: React.ReactNode
}

// Frame for signed-in pages: navigation, page heading and the sign-in guard.
export function AppShell({ user, loading, title, description, mood, actions, children }: Props) {
  const pathname = usePathname()
  const signOut = useSignOut()
  const { data: todayMoods } = useTodayMoods(user?.id || '')
  const pageMood = mood ?? todayMoods?.[0]?.mood_type ?? 'calm'

  if (loading) return <PageLoading />

  if (!user) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-5 p-6 text-center">
        <Logo />
        <h1 className="text-2xl font-semibold">Bu sayfa için giriş yapman gerekiyor</h1>
        <Button asChild size="lg">
          <Link href="/auth/signin">Giriş yap</Link>
        </Button>
      </main>
    )
  }

  return (
    <div style={moodStyle(pageMood)} className="mood-scene min-h-dvh pb-36 md:pb-20">
      <MoodBackdrop type={pageMood} />
      <header className="relative z-40">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav
            aria-label="Ana menü"
            className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] flex rounded-3xl bg-card p-1.5 shadow-xl shadow-black/10 md:static md:gap-1 md:rounded-full md:shadow-none"
          >
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-1 flex-col items-center gap-1 rounded-2xl py-2 text-[11px] font-medium transition-[background-color,color,transform] hover:-translate-y-0.5 active:scale-90 md:flex-none md:rounded-full md:px-4 md:text-sm',
                    active
                      ? 'bg-foreground text-background'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="size-5 md:hidden" aria-hidden="true" />
                  {label}
                </Link>
              )
            })}
          </nav>
          <Button variant="ghost" className="hover:bg-white/50" onClick={() => signOut.mutate()} disabled={signOut.isPending}>
            <LogOut aria-hidden="true" />
            {signOut.isPending ? 'Çıkılıyor...' : 'Çıkış yap'}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 pb-8 pt-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="animate-rise text-4xl font-bold tracking-tight md:text-6xl">{title}</h1>
            {description && <p className="mt-2">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        <div className="animate-rise" style={{ animationDelay: '120ms' }}>{children}</div>
      </main>
    </div>
  )
}
