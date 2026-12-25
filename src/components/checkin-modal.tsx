'use client'

import { useState } from 'react'
import { Modal } from '@/components/modal'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export type CheckInData = {
  stressLevel: number
  energyLevel: number
  sleepHours?: number
}

type Props = {
  open: boolean
  onClose: () => void
  onSave: (data: CheckInData) => void | Promise<void>
  defaultValues?: Partial<CheckInData>
}

export function CheckInModal({ open, onClose, onSave, defaultValues }: Props) {
  const [stress, setStress] = useState<number>(defaultValues?.stressLevel ?? 5)
  const [energy, setEnergy] = useState<number>(defaultValues?.energyLevel ?? 5)
  const [sleep, setSleep] = useState<number>(defaultValues?.sleepHours ?? 7)
  const [saving, setSaving] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [step, setStep] = useState(0) // 0..2

  const totalSteps = 3

  if (!open) return null

  const handleSave = async () => {
    try {
      setSaving(true)
      setErrorMessage('')
      await onSave({
        stressLevel: stress,
        energyLevel: energy,
        sleepHours: sleep,
      })
      onClose()
    } catch (error) {
      console.error('Check-in save failed:', error)
      setErrorMessage(error instanceof Error ? error.message : 'Check‑in kaydedilemedi. Lütfen tekrar dene.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title="Kısa check‑in" description={`Adım ${step + 1}/${totalSteps}`} onClose={onClose} className="max-w-md">
      <div className="mb-6 flex gap-1" aria-hidden="true">
        {Array.from({ length: totalSteps }, (_, i) => (
          <span key={i} className={cn('h-1.5 flex-1 rounded-full', i <= step ? 'bg-primary' : 'bg-muted')} />
        ))}
      </div>

      <div className="min-h-28">
        {step === 0 && <ScaleField id="stress" label="Stresin ne kadar yüksek?" value={stress} onChange={setStress} />}
        {step === 1 && <ScaleField id="energy" label="Enerjin ne durumda?" value={energy} onChange={setEnergy} />}
        {step === 2 && (
          <div className="space-y-3">
            <Label htmlFor="sleep" className="text-base">Dün gece kaç saat uyudun?</Label>
            <Input id="sleep" type="number" min={0} max={14} step={0.5} value={sleep} onChange={(e) => setSleep(Math.min(14, Math.max(0, Number(e.target.value))))} />
          </div>
        )}
      </div>

      {errorMessage && <p className="mt-4 text-sm text-destructive" role="alert">{errorMessage}</p>}

      <div className="mt-6 flex justify-between">
        <Button variant="ghost" onClick={() => setStep((s) => s - 1)} disabled={step === 0}>Geri</Button>
        {step < totalSteps - 1 ? (
          <Button onClick={() => setStep((s) => s + 1)}>İleri</Button>
        ) : (
          <Button onClick={handleSave} disabled={saving}>{saving ? 'Kaydediliyor...' : 'Kaydet'}</Button>
        )}
      </div>
    </Modal>
  )
}

function ScaleField({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (value: number) => void }) {
  return (
    <div>
      <label htmlFor={id} className="flex items-baseline justify-between font-medium">
        {label}
        <span className="font-display text-2xl font-semibold tabular-nums">
          {value}
          <span className="text-base font-normal text-muted-foreground">/10</span>
        </span>
      </label>
      <input id={id} type="range" min={1} max={10} value={value} onChange={(e) => onChange(Number(e.target.value))} className="mt-4 w-full" />
    </div>
  )
}
