'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, CalendarDays, ChartLine, LayoutDashboard, LogOut, Smile } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Logo } from '@/components/logo'
import { PageLoading } from '@/components/page-loading'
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
  const pageMood = mood ?? todayMoods?.[0]?.mood_type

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
    <div
      style={pageMood ? moodStyle(pageMood) : undefined}
      className={cn('min-h-screen pb-36 transition-colors duration-500 md:pb-20', pageMood && 'mood-tint-strong')}
    >
      <header className="bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Logo />
          <nav
            aria-label="Ana menü"
            className="fixed inset-x-0 bottom-0 z-40 flex border-t bg-card pb-[env(safe-area-inset-bottom)] md:static md:gap-1 md:border-0 md:pb-0"
          >
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = pathname === href
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-1 flex-col items-center gap-1 py-2.5 text-xs font-medium md:flex-none md:rounded-lg md:px-3 md:py-2 md:text-sm',
                    active
                      ? 'text-primary md:bg-secondary'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  <Icon className="size-5 md:hidden" aria-hidden="true" />
                  {label}
                </Link>
              )
            })}
          </nav>
          <Button variant="ghost" onClick={() => signOut.mutate()} disabled={signOut.isPending}>
            <LogOut aria-hidden="true" />
            {signOut.isPending ? 'Çıkılıyor...' : 'Çıkış yap'}
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-4 py-8 sm:flex-row sm:items-end sm:justify-between md:py-10">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{title}</h1>
            {description && <p className="mt-2">{description}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
        </div>
        {children}
      </main>
    </div>
  )
}
