'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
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
  Shield,
  Briefcase,
  Phone,
  Camera,
  Check,
  Loader2,
  Circle
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export default function EditUserPage() {
  const router = useRouter()
  const params = useParams()
  const userId = params?.id

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState<Role | ''>('')
  const [department, setDepartment] = useState('')
  const [phone, setPhone] = useState('')
  const [active, setActive] = useState(true)

  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!userId) return

    const fetchUser = async () => {
      setLoading(true)
      try {
        const res = await fetch(`/api/users/${userId}`)
        const data = await res.json()
        if (!res.ok) throw new Error(data.error || 'Erro ao carregar usuário')

        setName(data.name)
        setEmail(data.email)
        setRole(data.role)
        setDepartment(data.department || '')
        setPhone(data.phone || '')
        setActive(data.active ?? true)
        if (data.avatar) setPreviewUrl(data.avatar)
      } catch (err) {
        console.error(err)
        setError((err as Error).message)
      } finally {
        setLoading(false)
      }
    }

    fetchUser()
  }, [userId])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null
    setAvatarFile(file)
    if (file) setPreviewUrl(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!role) return setError('Selecione um cargo')
    if (!userId) return

    setSaving(true)

    try {
      const formData = new FormData()
      formData.append('name', name)
      formData.append('email', email)
      formData.append('role', role)
      formData.append('active', String(active))
      if (department) formData.append('department', department)
      if (phone) formData.append('phone', phone)
      if (avatarFile) formData.append('avatar', avatarFile)

      const res = await fetch(`/api/users/${userId}`, {
        method: 'PATCH',
        body: formData,
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Erro ao atualizar usuário')
      }

      router.push('/users')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setSaving(false)
    }
  }

  if (!userId) return (
    <div className="p-6 text-center">
      <p className="text-destructive font-bold">ID de utilizador inválido</p>
      <Link href="/users">
        <Button variant="link">Voltar para a lista</Button>
      </Link>
    </div>
  )

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Editar Colaborador</h1>
          <p className="text-muted-foreground">Atualize as informações e permissões de <b>{name || '...'}</b></p>
        </div>
        <Link href="/users">
          <Button variant="ghost" className="rounded-full gap-2">
            <ArrowLeft className="w-4 h-4" /> Voltar
          </Button>
        </Link>
      </div>

      {loading && !name ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-primary opacity-50" />
          <p className="text-muted-foreground animate-pulse">Carregando dados do utilizador...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Sidebar: Avatar & Status */}
          <div className="space-y-6">
            <Card className="p-8 flex flex-col items-center text-center space-y-6 border-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm rounded-3xl border border-white/10 shadow-xl">
              <div className="relative group">
                {previewUrl ? (
                  <div className="h-32 w-32 rounded-3xl overflow-hidden border-4 border-primary/20 shadow-2xl transition-transform group-hover:scale-105">
                    <Image
                      src={previewUrl}
                      alt="Avatar"
                      width={128}
                      height={128}
                      className="object-cover w-full h-full"
                      unoptimized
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
                <h3 className="font-bold">Alterar Avatar</h3>
                <p className="text-xs text-muted-foreground">Clique no ícone para carregar uma nova foto.</p>
              </div>

              <div className="w-full pt-4 space-y-3">
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-muted-foreground text-[12px]">Estado da Conta</span>
                  <button
                    type="button"
                    onClick={() => setActive(!active)}
                    className={cn(
                      "flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold border transition-all uppercase tracking-wider",
                      active ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-destructive/10 text-destructive border-destructive/20"
                    )}
                  >
                    <Circle className={cn("w-2 h-2 fill-current", active ? "text-green-500" : "text-destructive")} />
                    {active ? 'Ativo' : 'Inativo'}
                  </button>
                </div>
                <div className="flex items-center justify-between text-sm px-2">
                  <span className="text-muted-foreground text-[12px]">ID do Registo</span>
                  <span className="font-mono text-[10px] uppercase opacity-50">#{userId?.slice(-6)}</span>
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
                      <Shield className="w-4 h-4 text-primary" /> Perfil de Acesso
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value as Role)}
                      className="w-full h-12 bg-muted/30 border-none rounded-xl px-4 text-sm font-medium focus:ring-2 focus:ring-primary/50 outline-none appearance-none"
                      required
                    >
                      <option value="">Selecione um cargo...</option>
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
                      placeholder="Ex: Direção Geral"
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="h-12 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/50"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold flex items-center gap-2">
                      <Phone className="w-4 h-4 text-primary" /> Contacto Telefónico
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
                    <Button type="button" variant="ghost" className="rounded-xl h-12 px-8">Descartar</Button>
                  </Link>
                  <Button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl h-12 px-8 bg-primary hover:shadow-lg hover:shadow-primary/20 transition-all min-w-[180px]"
                  >
                    {saving ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <>
                        <Check className="w-4 h-4 mr-2" /> Salvar Alterações
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        </form>
      )}
    </div>
  )
}
