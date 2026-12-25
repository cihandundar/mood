import { Progress } from '@/components/ui/progress'
import type { CheckIn } from '@/lib/checkins'

export function CheckInMeters({ item }: { item: CheckIn }) {
  const meters = [
    { label: 'Stres', value: item.stressLevel },
    { label: 'Enerji', value: item.energyLevel },
  ]
  return (
    <div className="space-y-3 text-sm">
      {meters.map(({ label, value }) => (
        <div key={label}>
          <div className="mb-1.5 flex justify-between">
            <span>{label}</span>
            <span className="tabular-nums">{value ?? '-'}/10</span>
          </div>
          <Progress aria-label={label} value={(value ?? 0) * 10} />
        </div>
      ))}
      <div className="flex justify-between">
        <span>Uyku</span>
        <span className="tabular-nums">{item.sleepHours?.toLocaleString('tr-TR') ?? '-'} saat</span>
      </div>
    </div>
  )
}

export function CheckInsSection({ items }: { items: CheckIn[] }) {
  return (
    <section>
      <h2 className="text-xl font-semibold">Check‑in kayıtları</h2>
      <p className="mb-4 mt-1 text-sm">Son 7 gün</p>
      {items.length === 0 ? (
        <p className="rounded-3xl bg-card px-6 py-8 text-muted-foreground">
          Henüz check‑in yok. Stres, enerji ve uykunu eklemek için &quot;Kısa check‑in&quot;i kullan.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.slice(0, 9).map((item, index) => (
            <div key={index} className="rounded-3xl bg-card p-5">
              <time dateTime={item.timestamp} className="mb-4 block text-sm text-muted-foreground">
                {new Date(item.timestamp).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}
              </time>
              <CheckInMeters item={item} />
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
