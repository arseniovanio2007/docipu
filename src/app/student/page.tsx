'use client'

import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'
import {
  Plus,
  Search,
  Users,
  Loader2,
  MoreVertical,
  Edit,
  Trash2,
  MapPin,
  FileText,
  User as UserIcon,
  Circle
} from 'lucide-react'
import { Student } from '@/types/student'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { StudentsFilters } from './components/students-filters'
import { cn } from '@/lib/utils'

export default function StudentsPage() {
  const [allStudents, setAllStudents] = useState<Student[]>([])
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true)
      const res = await fetch('/api/students')
      const data = await res.json()
      if (res.ok) {
        setAllStudents(data)
        setFilteredStudents(data)
      } else {
        setError(data.error || 'Erro ao carregar alunos')
      }
    } catch (err) {
      console.error(err)
      setError('Erro ao carregar alunos')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStudents()
  }, [fetchStudents])

  const handleFilter = (filters: { fullName: string; registration: string }) => {
    const filtered = allStudents.filter((student) => {
      const nameMatch = student.fullName.toLowerCase().includes(filters.fullName.toLowerCase())
      const regMatch = student.registration.toLowerCase().includes(filters.registration.toLowerCase())
      return nameMatch && regMatch
    })
    setFilteredStudents(filtered)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja realmente desativar este aluno?')) return

    try {
      const res = await fetch(`/api/students/${id}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        setAllStudents((prev) => prev.filter((s) => s.id !== id))
        setFilteredStudents((prev) => prev.filter((s) => s.id !== id))
      } else {
        const data = await res.json()
        alert(data.error || 'Erro ao desativar aluno')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao desativar aluno')
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <Users className="w-8 h-8 text-primary" />
              Gestão de Alunos
            </h1>
            <p className="text-muted-foreground">
              Base de dados centralizada de estudantes e arquivos físicos.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link href="/student/create">
              <Button className="rounded-full px-6 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95">
                <Plus className="w-5 h-5 mr-2" />
                Novo Aluno
              </Button>
            </Link>
          </div>
        </div>

        <div className="mt-8">
          <StudentsFilters onFilter={handleFilter} />
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
          <Loader2 className="w-10 h-10 text-primary animate-spin" />
          <p className="text-muted-foreground animate-pulse font-medium">Sincronizando registros escolares...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 text-red-700 p-12 rounded-3xl flex flex-col items-center gap-4 text-center max-w-2xl mx-auto border-dashed">
          <p className="font-bold text-xl">{error}</p>
          <Button variant="outline" onClick={fetchStudents} className="rounded-full">Tentar Novamente</Button>
        </div>
      ) : (
        <Card className="border-none shadow-2xl shadow-slate-200/50 bg-white/80 backdrop-blur-md rounded-3xl overflow-hidden animate-in slide-in-from-bottom-4 duration-500">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="hover:bg-transparent border-slate-100">
                    <TableHead className="w-[100px] font-bold text-xs uppercase tracking-wider text-slate-500 pl-8">Status</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">Dados do Aluno</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">Identificação</TableHead>
                    <TableHead className="font-bold text-xs uppercase tracking-wider text-slate-500">Localização Física</TableHead>
                    <TableHead className="w-[100px] text-right font-bold text-xs uppercase tracking-wider text-slate-500 pr-8">Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-64 text-center">
                        <div className="flex flex-col items-center justify-center text-muted-foreground gap-2">
                          <Search className="w-8 h-8 opacity-20" />
                          <p className="font-medium">Nenhum aluno encontrado</p>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredStudents.map((student) => (
                      <TableRow key={student.id} className="group hover:bg-slate-50/50 border-slate-100 transition-colors">
                        <TableCell className="pl-8">
                          <Badge
                            variant="outline"
                            className={cn(
                              "font-bold text-[10px] uppercase tracking-tighter px-2 py-0.5",
                              student.active ? "bg-green-500/10 text-green-600 border-green-200" : "bg-slate-100 text-slate-500 border-slate-200"
                            )}
                          >
                            <Circle className={cn("w-2 h-2 mr-1 fill-current", student.active ? "text-green-500" : "text-slate-400")} />
                            {student.active ? 'Ativo' : 'Inativo'}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-bold text-slate-900 group-hover:text-primary transition-colors">{student.fullName}</span>
                            <span className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                              <FileText className="w-3 h-3" />
                              Processo: <span className="font-semibold text-slate-700">{student.processNumber}</span>
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2">
                              <Badge variant="secondary" className="bg-slate-100 text-slate-600 border-none font-medium h-5">BI: {student.bi || 'N/A'}</Badge>
                            </div>
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Matrícula: {student.registration}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-[10px] min-w-[200px]">
                            {student.locker && (
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <span className="font-bold text-slate-400 w-12 uppercase">Armário:</span>
                                <span className="bg-blue-50 text-blue-700 px-1.5 rounded font-black">{student.locker}</span>
                              </div>
                            )}
                            {student.drawer && (
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <span className="font-bold text-slate-400 w-12 uppercase">Gaveta:</span>
                                <span className="bg-indigo-50 text-indigo-700 px-1.5 rounded font-black">{student.drawer}</span>
                              </div>
                            )}
                            {student.row && (
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <span className="font-bold text-slate-400 w-12 uppercase">Fila:</span>
                                <span className="bg-purple-50 text-purple-700 px-1.5 rounded font-black">{student.row}</span>
                              </div>
                            )}
                            {student.column && (
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <span className="font-bold text-slate-400 w-12 uppercase">Coluna:</span>
                                <span className="bg-amber-50 text-amber-700 px-1.5 rounded font-black">{student.column}</span>
                              </div>
                            )}
                            {student.cell && (
                              <div className="flex items-center gap-1.5 text-slate-600">
                                <span className="font-bold text-slate-400 w-12 uppercase">Célula:</span>
                                <span className="bg-emerald-50 text-emerald-700 px-1.5 rounded font-black">{student.cell}</span>
                              </div>
                            )}
                            {!student.locker && !student.drawer && !student.row && !student.column && !student.cell && (
                              <span className="col-span-2 text-xs italic text-slate-400">Dados de localização não preenchidos</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="pr-8 text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-slate-200 shadow-sm border border-transparent">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[160px] shadow-xl border-slate-100">
                              <Link href={`/student/${student.id}/edit`}>
                                <DropdownMenuItem className="rounded-xl gap-2 cursor-pointer font-medium py-2">
                                  <Edit className="w-4 h-4 text-primary" /> Editar Perfil
                                </DropdownMenuItem>
                              </Link>
                              <Link href={`/student/${student.id}`}>
                                <DropdownMenuItem className="rounded-xl gap-2 cursor-pointer font-medium py-2">
                                  <FileText className="w-4 h-4 text-blue-500" /> Ver Documentos
                                </DropdownMenuItem>
                              </Link>
                              <DropdownMenuItem
                                className="rounded-xl gap-2 text-destructive focus:text-destructive cursor-pointer font-medium py-2"
                                onClick={() => handleDelete(student.id)}
                              >
                                <Trash2 className="w-4 h-4" /> Arquivar Aluno
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
