import { MoodCharacter } from '@/components/mood-character'

export function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status">
      <div className="text-center">
        <MoodCharacter type="excited" live className="mx-auto size-24" />
        <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
      </div>
    </div>
  )
}
