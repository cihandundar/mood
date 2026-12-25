import { MoodForm } from '@/components/mood-form'

export function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status">
      <div className="text-center">
        <MoodForm type="calm" live className="mx-auto size-24" />
        <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
      </div>
    </div>
  )
}
