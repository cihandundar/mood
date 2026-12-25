import Link from 'next/link'
import { MoodCharacter } from '@/components/mood-character'

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold tracking-tight">
      <MoodCharacter type="happy" live className="size-8" />
      Mood Tracker
    </Link>
  )
}
