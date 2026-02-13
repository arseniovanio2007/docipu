'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Role } from '@/generated/prisma/enums'
import { cn } from '@/lib/utils'
import {
  ArrowLeft,
  User,
  Mail,
  Lock,
  Shield,
  Briefcase,
  Phone,
  Camera,
  Check,
  Loader2
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { translateRole } from '@/lib/util'

export default function CreateUserPage() {
  const router = useRouter()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [department, setDepartment] = useState('')
  const [phone, setPhone] = useState('')

  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setAvatarFile(file)
    if (file) setPreviewUrl(URL.createObjectURL(file))
    else setPreviewUrl(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!role) return setError('Selecione um cargo')

    setLoading(true)

    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('email', email)
      formData.append('password', password)
      formData.append('role', role)
      if (department) formData.append('department', department)
      if (phone) formData.append('phone', phone)
      if (avatarFile) formData.append('avatar', avatarFile)

      const res = await fetch('/api/users', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erro ao criar usuário')
      }

      router.push('/users')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Novo Colaborador</h1>
          <p className="text-muted-foreground">Registe um novo membro na equipa e defina as suas permissões.</p>
        </div>
        <Link href="/users">
          <Button variant="ghost" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar: Avatar & Status */}
        <div className="space-y-6">
          <Card className="p-8 flex flex-col items-center text-center space-y-6 border-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-3xl border border-white/10 shadow-xl">
            <div className="relative group">
              {previewUrl ? (
                <div className="h-32 w-32 rounded-3xl overflow-hidden border-4 border-primary/20 shadow-2xl transition-transform group-hover:scale-105">
                  <Image
                    src={previewUrl}
                    alt="Preview"
                    width={128}
                    height={128}
                    className="object-cover w-full h-full"
                  />
                </div>
              ) : (
                <div className="h-32 w-32 rounded-3xl bg-primary/5 flex items-center justify-center border-4 border-dashed border-primary/20 group-hover:bg-primary/10 transition-all">
                  <User className="h-12 w-12 text-primary/30" />
                </div>
              )}
              <button
                type="button"
                onClick={() => document.getElementById('avatarInput')?.click()}
                className="absolute -bottom-2 -right-2 h-10 w-10 bg-primary text-white rounded-xl shadow-lg flex items-center justify-center hover:scale-110 active:scale-90 transition-all border-4 border-background"
              >
                <Camera className="h-4 w-4" />
              </button>
              <input
                id="avatarInput"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
              />
            </div>

            <div className="space-y-1">
              <h3 className="font-bold">Foto de Perfil</h3>
              <p className="text-xs text-muted-foreground">Upload de imagem JPG ou PNG. Máx 2MB.</p>
            </div>

            <div className="w-full pt-4 space-y-3">
              <div className="flex items-center justify-between text-sm px-2">
                <span className="text-muted-foreground">Estado</span>
                <Badge className="bg-green-500/10 text-green-500 border-green-500/20">Novo Registo</Badge>
              </div>
              <div className="flex items-center justify-between text-sm px-2">
                <span className="text-muted-foreground">Data</span>
                <span className="font-medium text-[12px]">{new Date().toLocaleDateString()}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Form Fields */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-8 border-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-3xl border border-white/10 shadow-xl">
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <User className="w-4 h-4 text-primary" /> Nome Completo
                  </label>
                  <Input
                    placeholder="Ex: João Silva"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="h-12 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <Mail className="w-4 h-4 text-primary" /> Email Profissional
                  </label>
                  <Input
                    type="email"
                    placeholder="joao@servidor.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="h-12 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary" /> Senha Inicial
                  </label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-12 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <Shield className="w-4 h-4 text-primary" /> Cargo / Função
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as Role)}
                    className="w-full h-12 bg-muted/30 border-none rounded-xl px-4 text-sm font-medium focus:ring-2 focus:ring-primary/50 outline-none appearance-none"
                    required
                  >
                    <option value="">Selecione um perfil...</option>
                    <option value="ADMIN">Administrador</option>
                    <option value="DIRECTOR">Diretor</option>
                    <option value="PEDAGOGIC_SECRETARY">Secretário Pedagógico</option>
                    <option value="GENERAL_SECRETARY">Secretário Geral</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-primary" /> Departamento
                  </label>
                  <Input
                    placeholder="Ex: Recursos Humanos"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="h-12 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold flex items-center gap-2">
                    <Phone className="w-4 h-4 text-primary" /> Telefone
                  </label>
                  <Input
                    placeholder="+244 9..."
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="h-12 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/50"
                  />
                </div>
              </div>

              {error && (
                <div className="p-4 bg-destructive/10 text-destructive rounded-xl text-sm font-medium border border-destructive/20 animate-in shake-1">
                  {error}
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3">
                <Link href="/users">
                  <Button type="button" variant="ghost" className="rounded-xl h-12 px-8">Cancelar</Button>
                </Link>
                <Button
                  type="submit"
                  disabled={loading}
                  className="rounded-xl h-12 px-8 bg-primary hover:shadow-lg hover:shadow-primary/20 transition-all"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <>
                      <Check className="w-4 h-4 mr-2" /> Finalizar Registo
                    </>
                  )}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </form>
    </div>
  )
}
