'use client'

import { useState } from 'react'
import { useSignIn } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { AuthLayout } from '@/components/auth-layout'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SignIn() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const signIn = useSignIn()
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    try {
      await signIn.mutateAsync({ email, password })
      router.push('/')
    } catch (error) {
      console.error('Sign in error:', error)
    }
  }

  return (
    <AuthLayout
      title="Tekrar hoş geldin"
      description="Kaldığın yerden devam etmek için giriş yap."
      footer={
        <>
          Hesabın yok mu?{' '}
          <Link href="/auth/signup" className="font-medium text-primary underline underline-offset-4">Kayıt ol</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            autoComplete="email"
            type="email"
            placeholder="ornek@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label htmlFor="password">Şifre</Label>
          <Input
            id="password"
            autoComplete="current-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button 
          type="submit" 
          size="lg"
          className="w-full"
          disabled={signIn.isPending}
        >
          {signIn.isPending ? 'Giriş yapılıyor...' : 'Giriş yap'}
        </Button>

        {signIn.isError && (
          <p className="text-sm text-destructive" role="alert">
            Giriş başarısız. Email ve şifreni kontrol et.
          </p>
        )}
      </form>
    </AuthLayout>
  )
}
