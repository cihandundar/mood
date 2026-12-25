export function PageLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status">
      <div className="text-center">
        <div className="mx-auto size-10 animate-spin rounded-full border-3 border-border border-t-primary" />
        <p className="mt-4 text-muted-foreground">Yükleniyor...</p>
      </div>
    </div>
  )
}
