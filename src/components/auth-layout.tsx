import { Logo } from '@/components/logo'

type Props = { title: string; description: string; footer: React.ReactNode; children: React.ReactNode }

export function AuthLayout({ title, description, footer, children }: Props) {
  return (
    <div className="flex min-h-screen flex-col px-4 py-5 sm:px-6">
      <div className="mx-auto w-full max-w-6xl"><Logo /></div>
      <main className="mx-auto my-auto w-full max-w-md py-10">
        <h1 className="text-4xl font-semibold tracking-tight">{title}</h1>
        <p className="mt-2 text-muted-foreground">{description}</p>
        <div className="mt-8 rounded-2xl border bg-card p-6">{children}</div>
        <p className="mt-6 text-sm text-muted-foreground">{footer}</p>
      </main>
    </div>
  )
}
