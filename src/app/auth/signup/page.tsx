'use client'

import { useState } from 'react'
import { useSignUp } from '@/lib/hooks/useAuth'
import { Button } from '@/components/ui/button'
import { AuthLayout } from '@/components/auth-layout'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function SignUp() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [infoMessage, setInfoMessage] = useState('')
  const signUp = useSignUp()
  const router = useRouter()

  const validateEmail = (email: string) => {
    // Çok esnek email validasyonu - herhangi bir format kabul et
    return email.trim().length > 0 && email.includes('@')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    setInfoMessage('')
    
    if (!name.trim()) {
      setErrorMessage('Ad Soyad alanı boş olamaz!')
      return
    }
    
    if (!validateEmail(email)) {
      setErrorMessage('Geçerli bir email adresi gir.')
      return
    }
    
    if (password !== confirmPassword) {
      setErrorMessage('Şifreler eşleşmiyor!')
      return
    }
    
    if (password.length < 6) {
      setErrorMessage('Şifre en az 6 karakter olmalıdır!')
      return
    }
    
    try {
      const { session } = await signUp.mutateAsync({ email, password, name })
      if (!session) {
        setInfoMessage('Kayıt alındı. Giriş yapmadan önce email adresine gönderilen bağlantıyı onayla.')
        return
      }
      // Başarılı kayıt sonrası dashboard'a yönlendir
      router.push('/dashboard')
    } catch (error: unknown) {
      console.error('Sign up error:', error)

      let message = 'Bilinmeyen hata'
      if (error instanceof Error) {
        message = error.message
      } else if (typeof error === 'object' && error !== null && 'message' in error) {
        const maybe = (error as { message?: unknown }).message
        if (typeof maybe === 'string') message = maybe
      }

      const lower = message.toLowerCase()
      // Supabase hata mesajlarını Türkçe'ye çevir
      if (lower.includes('password')) {
        setErrorMessage('Şifre çok zayıf. Daha güçlü bir şifre seç.')
      } else if (lower.includes('already registered')) {
        setErrorMessage('Bu email adresi zaten kayıtlı. Giriş yapmayı dene.')
      } else {
        setErrorMessage(`Kayıt başarısız: ${message}`)
      }
    }
  }

  return (
    <AuthLayout
      title="Hesap oluştur"
      description="Ruh halini takip etmeye başlamak için kayıt ol."
      footer={
        <>
          Zaten hesabın var mı?{' '}
          <Link href="/auth/signin" className="font-medium text-primary underline underline-offset-4">Giriş yap</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name">Ad Soyad</Label>
          <Input
            id="name"
            autoComplete="name"
            type="text"
            placeholder="Adın Soyadın"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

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
            autoComplete="new-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Şifre Tekrar</Label>
          <Input
            id="confirmPassword"
            autoComplete="new-password"
            type="password"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />
        </div>

        <Button 
          type="submit" 
          size="lg"
          className="w-full"
          disabled={signUp.isPending}
        >
          {signUp.isPending ? 'Kayıt oluşturuluyor...' : 'Kayıt ol'}
        </Button>

        {(signUp.isError || errorMessage) && (
          <p className="text-sm text-destructive" role="alert">
            {errorMessage || 'Kayıt başarısız. Lütfen tekrar dene.'}
          </p>
        )}

        {infoMessage && (
          <p className="text-sm text-primary" role="status">{infoMessage}</p>
        )}
      </form>
    </AuthLayout>
  )
}
