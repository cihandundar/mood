import Link from 'next/link'
import { MoodForm } from '@/components/mood-form'

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
      <MoodForm type="calm" className="size-8" />
      Mood Tracker
    </Link>
  )
}
