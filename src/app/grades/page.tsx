'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useAuth } from '@/context/AuthContext'
import { Plus, Search, FileText, Pencil, Trash2, BookOpen, Filter, Hash, GraduationCap, Calendar, Download, Eye, Loader2, Info } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

type Grade = {
  id: string
  subject: string
  year: number
  period: string
  status: string
  fileUrl?: string
  class: {
    name: string
    course?: {
      name: string
    }
  }
  createdBy: {
    name: string
  }
}

export default function GradesPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [grades, setGrades] = useState<Grade[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    subject: '',
    year: '',
    course: '',
    period: ''
  })

  const fetchGrades = async () => {
    setLoading(true)
    const params = new URLSearchParams()
    if (filters.subject) params.append('subject', filters.subject)
    if (filters.year) params.append('year', filters.year)
    if (filters.course) params.append('course', filters.course)
    if (filters.period && filters.period !== 'all') params.append('period', filters.period)

    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch(`/api/grade?${params.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.ok) {
        const data = await res.json()
        setGrades(data)
      }
    } catch (error) {
      console.error('Erro ao buscar pautas', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchGrades()
  }, [])

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Tem certeza que deseja excluir esta pauta definitiva? Esta ação é irreversível.')) return
    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch(`/api/grade/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })
      if (res.ok) {
        setGrades(prev => prev.filter(g => g.id !== id))
      } else {
        alert('Erro ao excluir pauta')
      }
    } catch (error) {
      console.error(error)
      alert('Erro ao excluir pauta')
    }
  }

  const canEdit = user?.role !== 'STUDENT'

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-blue-500/5 rounded-full translate-y-1/2 blur-2xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="p-4 bg-primary/10 rounded-2xl text-primary shadow-inner">
              <BookOpen className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h1 className="text-4xl font-black tracking-tight text-slate-900">
                Repositório de Pautas
              </h1>
              <p className="text-muted-foreground text-lg max-w-xl font-medium">
                Gestão centralizada de notas acadêmicas e aproveitamento letivo.
              </p>
            </div>
          </div>

          {canEdit && (
            <Link href="/grades/create">
              <Button className="h-14 px-8 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all group">
                <Plus className="mr-2 h-6 w-6 group-hover:rotate-90 transition-transform duration-300" />
                Lançar Pauta
              </Button>
            </Link>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar */}
        <Card className="lg:col-span-1 border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl h-fit">
          <CardHeader className="p-6 pb-2">
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Filter className="w-5 h-5 text-primary" />
              Filtros
            </CardTitle>
            <CardDescription className="text-xs font-semibold uppercase tracking-wider">Refinar Pesquisa</CardDescription>
          </CardHeader>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Disciplina</Label>
              <div className="relative group">
                <Input
                  placeholder="Ex: Matemática"
                  value={filters.subject}
                  onChange={e => handleFilterChange('subject', e.target.value)}
                  className="h-11 rounded-xl border-slate-200 bg-white shadow-sm focus:ring-primary focus:border-primary transition-all pr-10"
                />
                <Search className="absolute right-3 top-3 w-4 h-4 text-slate-400 group-focus-within:text-primary transition-colors" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Curso</Label>
              <div className="relative group">
                <Input
                  placeholder="Ex: Informática"
                  value={filters.course}
                  onChange={e => handleFilterChange('course', e.target.value)}
                  className="h-11 rounded-xl border-slate-200 bg-white shadow-sm pr-10"
                />
                <GraduationCap className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Trimestre</Label>
              <Select value={filters.period} onValueChange={v => handleFilterChange('period', v)}>
                <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-white shadow-sm">
                  <SelectValue placeholder="Todos os períodos" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                  <SelectItem value="all">Todos</SelectItem>
                  <SelectItem value="1º Trimestre">1º Trimestre</SelectItem>
                  <SelectItem value="2º Trimestre">2º Trimestre</SelectItem>
                  <SelectItem value="3º Trimestre">3º Trimestre</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Ano Acadêmico</Label>
              <div className="relative group">
                <Input
                  placeholder="Ex: 2024"
                  type="number"
                  value={filters.year}
                  onChange={e => handleFilterChange('year', e.target.value)}
                  className="h-11 rounded-xl border-slate-200 bg-white shadow-sm pr-10"
                />
                <Calendar className="absolute right-3 top-3 w-4 h-4 text-slate-400" />
              </div>
            </div>

            <Button onClick={fetchGrades} className="w-full h-11 rounded-xl font-bold shadow-md shadow-primary/10 transition-all hover:scale-[1.02]">
              Aplicar Filtros
            </Button>
          </CardContent>
        </Card>

        {/* Grades Table */}
        <Card className="lg:col-span-3 border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl overflow-hidden">
          <CardHeader className="p-8 border-b border-slate-100/50 flex flex-row items-center justify-between bg-white/20">
            <div className="space-y-1">
              <CardTitle className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                <Info className="w-6 h-6 text-primary" />
                Pautas Registradas
              </CardTitle>
              <CardDescription className="font-medium">Total de {grades.length} pautas encontradas no registro.</CardDescription>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader className="bg-slate-50/50">
                <TableRow className="hover:bg-transparent border-slate-100">
                  <TableHead className="px-8 h-14 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Disciplina / Professor</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Turma / Curso</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Período</TableHead>
                  <TableHead className="h-14 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Status</TableHead>
                  <TableHead className="text-right px-8 h-14 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="w-10 h-10 text-primary animate-spin" />
                        <p className="text-muted-foreground font-medium animate-pulse">Sincronizando registros...</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : grades.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center">
                      <div className="max-w-xs mx-auto space-y-4 opacity-50">
                        <BookOpen className="w-16 h-16 mx-auto text-slate-300" />
                        <p className="text-slate-500 font-bold">Nenhuma pauta encontrada.</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  grades.map(grade => (
                    <TableRow key={grade.id} className="group hover:bg-white/60 transition-colors border-slate-100">
                      <TableCell className="px-8 py-4">
                        <div className="space-y-0.5">
                          <p className="font-black text-slate-800 text-base">{grade.subject}</p>
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground uppercase tracking-tighter">
                            <div className="w-5 h-5 rounded-full bg-slate-100 flex items-center justify-center text-[10px] font-bold text-primary">
                              {grade.createdBy.name.charAt(0)}
                            </div>
                            {grade.createdBy.name}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-700">{grade.class?.name}</p>
                          <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{grade.class?.course?.name || 'Geral'}</p>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <div className="flex flex-col">
                          <span className="text-xs font-bold text-slate-600">{grade.period}</span>
                          <span className="text-[10px] font-medium text-slate-400 bg-slate-50 px-2 py-0.5 rounded-full w-fit mt-1 border border-slate-100">{grade.year}</span>
                        </div>
                      </TableCell>
                      <TableCell className="py-4">
                        <Badge variant="outline" className={cn(
                          "font-bold text-[9px] px-2 py-1 rounded-lg uppercase tracking-wider",
                          grade.status === 'SIGNED' ? "bg-emerald-50 text-emerald-700 border-emerald-100" :
                            grade.status === 'PENDING' ? "bg-amber-50 text-amber-700 border-amber-100" :
                              "bg-slate-50 text-slate-700 border-slate-100"
                        )}>
                          {grade.status === 'SIGNED' ? 'Publicado' : 'Pendente'}
                        </Badge>
                      </TableCell>
                      <TableCell className="px-8 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {grade.fileUrl && (
                            <Button variant="ghost" size="icon" className="group-hover:bg-primary/10 text-primary transition-all rounded-xl h-10 w-10" asChild>
                              <a href={grade.fileUrl} target="_blank" rel="noopener noreferrer">
                                <Download className="h-5 w-5" />
                              </a>
                            </Button>
                          )}
                          {canEdit && (
                            <>
                              <Link href={`/grades/${grade.id}/edit`}>
                                <Button variant="ghost" size="icon" className="group-hover:bg-blue-50 text-blue-600 transition-all rounded-xl h-10 w-10">
                                  <Pencil className="h-4 w-4" />
                                </Button>
                              </Link>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(grade.id)}
                                className="group-hover:bg-rose-50 text-rose-500 hover:text-rose-600 transition-all rounded-xl h-10 w-10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </>
                          )}
                          <Link href={`/grades/${grade.id}`}>
                            <Button variant="ghost" size="icon" className="group-hover:bg-slate-100 text-slate-500 transition-all rounded-xl h-10 w-10">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
