'use client'

import * as React from 'react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { signIn, useSession } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Mail, Lock, Loader2, AlertCircle, ShieldCheck, Files } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const { data: session, status } = useSession()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Client-side redirect if already authenticated
  React.useEffect(() => {
    if (status === 'authenticated') {
      router.push('/dashboard') // Middleware will handle the specific role redirect
    }
  }, [status, router])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      })

      if (result?.error) {
        // Map common NextAuth error messages to user-friendly Portuguese
        // Note: With Credentials provider, if authorize() returns null, the error is usually 'CredentialsSignin'
        if (result.error === 'CredentialsSignin') {
          setError('Email ou palavra-passe incorretos.')
        } else if (result.error === 'AccessDenied') {
          setError('O acesso foi negado. A sua conta pode estar inativa ou banida.')
        } else {
          setError('Falha na autenticação. Por favor, tente novamente.')
        }
        setLoading(false)
        return
      }

      router.refresh()
      // Let the middleware decide where to take us, or redirect to a stable start point
      router.push('/dashboard/admin')

    } catch (err) {
      setError('Ocorreu um erro inesperado no sistema. Tente novamente mais tarde.')
    } finally {
      // setLoading(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center bg-white px-4 font-sans">

      <Card className="w-full max-w-[440px] border-slate-200/60 shadow-[0_32px_64px_-16px_rgba(0,0,0,0.1)] bg-white rounded-3xl overflow-hidden relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="h-1.5 w-full bg-slate-900" />

        <CardHeader className="pt-12 pb-10 text-center space-y-3">
          <div className="mx-auto w-14 h-14 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-center text-slate-900 mb-2 shadow-sm">
            <Files className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <CardTitle className="text-3xl font-bold tracking-tight text-slate-900">
              Autenticação
            </CardTitle>
            <CardDescription className="text-sm font-medium text-slate-500 uppercase tracking-widest">
              Sistema de Gestão de Arquivos do IPU
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="px-10 pb-12">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-[11px] font-bold uppercase tracking-wider text-slate-600 ml-1">
                Utilizador
              </Label>
              <div className="relative">
                <Input
                  id="email"
                  type="email"
                  placeholder="utilizador@ipu.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-1 focus:ring-slate-900 transition-all pl-11"
                  required
                />
                <Mail className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between ml-1">
                <Label htmlFor="password" className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                  Palavra-passe
                </Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 rounded-xl border-slate-200 bg-slate-50/50 focus:bg-white focus:ring-1 focus:ring-slate-900 transition-all pl-11"
                  required
                />
                <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-400" />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-100 rounded-xl text-red-700">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="text-xs font-semibold">{error}</p>
              </div>
            )}

            <Button
              className="w-full h-12 rounded-xl text-sm font-bold bg-slate-900 hover:bg-slate-800 text-white transition-all shadow-lg active:scale-[0.98]"
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>A processar...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center gap-2">
                  <span>Aceder ao Sistema</span>
                  <ShieldCheck className="w-4 h-4" />
                </div>
              )}
            </Button>
          </form>

          <div className="mt-10 pt-8 border-t border-slate-100 text-center">
            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-[0.2em]">
              Instituto Politécnico do Uíge
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Subtle Bottom Branding */}
      <div className="absolute bottom-8 text-[11px] font-medium text-slate-400">
        &copy; {new Date().getFullYear()} Gestão Documental Digital • Todos os direitos reservados
      </div>
    </div>
  )
}
