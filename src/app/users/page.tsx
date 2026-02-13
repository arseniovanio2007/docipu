'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import {
  Search,
  UserPlus,
  Filter,
  Mail,
  Phone,
  Shield,
  MoreVertical,
  Edit,
  Trash2,
  Calendar,
  Clock,
  Circle
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Role } from '@/generated/prisma/enums'
import { cn } from '@/lib/utils'
import { translateRole } from '@/lib/util'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

type User = {
  id: string
  name: string
  email: string
  role: Role
  department?: string
  phone?: string
  active: boolean
  avatar?: string
  lastLoginAt?: string
  createdAt: string
  updatedAt: string
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filterRole, setFilterRole] = useState<Role | ''>('')
  const [searchTerm, setSearchTerm] = useState('')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)

    try {
      const params = new URLSearchParams()
      if (filterRole) params.append('role', filterRole)

      const res = await fetch(`/api/users?${params.toString()}`)
      const data = await res.json()
      if (res.ok) setUsers(data)
      else setError(data.error || 'Erro ao carregar usuários')
    } catch (err) {
      console.error(err)
      setError('Erro ao carregar usuários')
    } finally {
      setLoading(false)
    }
  }, [filterRole])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente deletar este usuário?')) return

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setUsers(users.filter((u) => u.id !== id))
      } else {
        const data = await res.json()
        alert(data.error || 'Erro ao deletar usuário')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao deletar usuário')
    }
  }

  const getRoleBadge = (role: Role) => {
    const configs = {
      ADMIN: { color: 'bg-blue-500/10 text-blue-500 border-blue-500/20' },
      DIRECTOR: { color: 'bg-purple-500/10 text-purple-500 border-purple-500/20' },
      PEDAGOGIC_SECRETARY: { color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' },
      GENERAL_SECRETARY: { color: 'bg-green-500/10 text-green-500 border-green-500/20' },
    }
    const config = configs[role] || { color: 'bg-gray-500/10 text-gray-500' }

    return (
      <Badge variant="outline" className={cn("font-bold text-[10px] uppercase tracking-wider px-2 py-0.5", config.color)}>
        <Shield className="w-3 h-3 mr-1" />
        {translateRole(role)}
      </Badge>
    )
  }

  const filteredUsers = users.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.department?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  if (loading && users.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
            Gestão de Equipa
          </h1>
          <p className="text-muted-foreground mt-1">
            Gerencie as permissões e informações de todos os usuários do sistema.
          </p>
        </div>

        <Link href="/users/create">
          <Button className="rounded-full px-6 shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95">
            <UserPlus className="w-4 h-4 mr-2" />
            Adicionar Usuário
          </Button>
        </Link>
      </div>

      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
          <Input
            placeholder="Procurar por nome, email ou departamento..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-12 bg-muted/40 border-none rounded-xl focus-visible:ring-2 focus-visible:ring-primary/50 transition-all"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={filterRole}
            onChange={(e) => setFilterRole(e.target.value as Role | '')}
            className="h-12 border-none bg-muted/40 rounded-xl px-4 text-sm font-medium focus:ring-2 focus:ring-primary/50 outline-none min-w-[180px]"
          >
            <option value="">Todos os Cargos</option>
            <option value="ADMIN">{translateRole('ADMIN')}</option>
            <option value="DIRECTOR">{translateRole('DIRECTOR')}</option>
            <option value="PEDAGOGIC_SECRETARY">{translateRole('PEDAGOGIC_SECRETARY')}</option>
            <option value="GENERAL_SECRETARY">{translateRole('GENERAL_SECRETARY')}</option>
          </select>
          <Button variant="ghost" className="h-12 w-12 rounded-xl bg-muted/40" onClick={() => fetchUsers()}>
            <Filter className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {error ? (
        <Card className="p-12 border-dashed border-2 flex flex-center text-center justify-center flex-col gap-4 text-destructive bg-destructive/5 rounded-3xl">
          <p className="font-medium">{error}</p>
          <Button variant="outline" onClick={fetchUsers} className="mx-auto border-destructive/20 text-destructive hover:bg-destructive/10">Tentar novamente</Button>
        </Card>
      ) : filteredUsers.length === 0 ? (
        <div className="py-20 text-center space-y-4">
          <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
            <Search className="h-10 w-10 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground font-medium">Nenhum utilizador encontrado para a sua pesquisa.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {filteredUsers.map((user) => (
            <Card
              key={user.id}
              className="group overflow-hidden border-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-sm hover:shadow-2xl hover:shadow-primary/5 hover:-translate-y-1 transition-all duration-300 rounded-3xl border border-white/10"
            >
              <div className="p-6 space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      {user.avatar ? (
                        <div className="h-14 w-14 rounded-2xl overflow-hidden border-2 border-primary/20">
                          <Image
                            src={user.avatar}
                            alt={user.name}
                            width={56}
                            height={56}
                            className="object-cover"
                            unoptimized
                          />
                        </div>
                      ) : (
                        <div className="h-14 w-14 rounded-2xl bg-primary/10 flex items-center justify-center text-xl font-bold text-primary border-2 border-primary/20">
                          {user.name[0].toUpperCase()}
                        </div>
                      )}
                      <div className={cn(
                        "absolute -bottom-1 -right-1 h-4 w-4 rounded-full border-2 border-background",
                        user.active ? "bg-green-500" : "bg-gray-400"
                      )} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">
                        {user.name}
                      </h3>
                      <p className="text-xs text-muted-foreground font-medium flex items-center gap-1 mt-0.5">
                        <Circle className={cn("w-1.5 h-1.5 fill-current", user.active ? "text-green-500" : "text-gray-400")} />
                        {user.active ? 'Ativo' : 'Inativo'} • {user.department || 'Geral'}
                      </p>
                    </div>
                  </div>

                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="rounded-xl p-2 min-w-[140px]">
                      <Link href={`/users/${user.id}/edit`}>
                        <DropdownMenuItem className="rounded-lg gap-2 cursor-pointer">
                          <Edit className="w-4 h-4" /> Editar
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuItem
                        className="rounded-lg gap-2 text-destructive focus:text-destructive cursor-pointer"
                        onClick={() => handleDelete(user.id)}
                      >
                        <Trash2 className="w-4 h-4" /> Eliminar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>

                <div className="space-y-2 py-2">
                  <div className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors truncate">
                    <Mail className="w-4 h-4 shrink-0" />
                    <span>{user.email}</span>
                  </div>
                  {user.phone && (
                    <div className="flex items-center gap-3 text-sm text-muted-foreground hover:text-foreground transition-colors">
                      <Phone className="w-4 h-4 shrink-0" />
                      <span>{user.phone}</span>
                    </div>
                  )}
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  {getRoleBadge(user.role)}
                </div>

                <div className="pt-4 mt-4 border-t border-muted/50 flex items-center justify-between text-[10px] text-muted-foreground font-medium">
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Último acesso: {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleDateString() : 'Nunca'}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    Membro desde: {new Date(user.createdAt).getFullYear()}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
