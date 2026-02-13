'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import {
    Plus,
    Search,
    Users,
    BookOpen,
    Calendar,
    Clock,
    MapPin,
    MoreVertical,
    Edit,
    Trash2,
    Filter,
    GraduationCap,
    Layers,
    School
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DashboardHeader } from '../dashboard/components/dashboard-header'

type ClassRoom = {
    id: string
    name: string
    grade: string
    section: string
    year: number
    shift: 'MANHÃ' | 'TARDE'
    capacity: number
    active: boolean
    room?: { name: string; block?: string }
    course?: { name: string }
    _count?: { enrollments: number }
}

export default function ClassesPage() {
    const [classes, setClasses] = useState<ClassRoom[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterYear, setFilterYear] = useState<string>('')

    const fetchClasses = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const params = new URLSearchParams()
            if (filterYear) params.append('year', filterYear)

            const res = await fetch(`/api/classRooms?${params.toString()}`)
            if (!res.ok) throw new Error('Erro ao carregar turmas')
            const data = await res.json()
            setClasses(data)
        } catch (err) {
            console.error(err)
            setError('Não foi possível carregar a lista de turmas.')
        } finally {
            setLoading(false)
        }
    }, [filterYear])

    useEffect(() => {
        fetchClasses()
    }, [fetchClasses])

    const handleDelete = async (id: string) => {
        if (!confirm('Deseja realmente desativar esta turma?')) return
        try {
            const res = await fetch(`/api/classRooms/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setClasses(classes.map(c => c.id === id ? { ...c, active: false } : c))
            } else {
                alert('Erro ao desativar turma')
            }
        } catch (err) {
            alert('Erro inesperado')
        }
    }

    const filteredClasses = classes.filter(cls =>
        cls.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        cls.course?.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const currentYear = new Date().getFullYear()
    const years = Array.from({ length: 5 }, (_, i) => (currentYear + 1 - i).toString())

    if (loading && classes.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            <DashboardHeader
                title="Gestão de Turmas"
                subtitle="Organize os ciclos letivos, níveis acadêmicos e enturmação de alunos."
                icon={School}
            />

            <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                        placeholder="Procurar por nome da turma ou curso..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 bg-white/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 shadow-sm"
                    />
                </div>

                <div className="flex gap-2">
                    <select
                        value={filterYear}
                        onChange={(e) => setFilterYear(e.target.value)}
                        className="h-12 border-none bg-white/50 rounded-2xl px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none min-w-[120px] shadow-sm appearance-none cursor-pointer"
                    >
                        <option value="">Todos Anos</option>
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>

                    <Link href="/classes/create">
                        <Button className="h-12 rounded-2xl px-6 shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-2">
                            <Plus className="w-5 h-5" />
                            Nova Turma
                        </Button>
                    </Link>
                </div>
            </div>

            {filteredClasses.length === 0 ? (
                <div className="py-20 text-center space-y-4 bg-muted/20 rounded-3xl border border-dashed">
                    <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                        <Layers className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground font-medium">Nenhuma turma encontrada para os critérios selecionados.</p>
                    <Button variant="ghost" onClick={() => { setSearchTerm(''); setFilterYear(''); }}>Restaurar filtros</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredClasses.map((cls) => (
                        <Card
                            key={cls.id}
                            className={cn(
                                "group relative overflow-hidden border-none bg-white/60 dark:bg-slate-900/60 backdrop-blur-md hover:shadow-2xl transition-all duration-500 rounded-[2.5rem] border border-white/20",
                                !cls.active && "opacity-60"
                            )}
                        >
                            {/* Header Visual Stripe */}
                            <div className={cn(
                                "h-2 w-full",
                                cls.shift === 'MANHÃ' ? "bg-amber-400" : "bg-indigo-500"
                            )} />

                            <div className="p-8 space-y-6">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <h3 className="font-black text-2xl text-slate-900 dark:text-white leading-tight">
                                            {cls.name}
                                        </h3>
                                        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">
                                            {cls.course?.name || 'Curso não definido'}
                                        </p>
                                    </div>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="rounded-full hover:bg-slate-100">
                                                <MoreVertical className="h-5 w-5 text-slate-400" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[150px] shadow-2xl">
                                            <Link href={`/classes/${cls.id}/edit`}>
                                                <DropdownMenuItem className="rounded-xl gap-2 cursor-pointer font-bold text-xs uppercase tracking-wider">
                                                    <Edit className="w-4 h-4" /> Editar Configurações
                                                </DropdownMenuItem>
                                            </Link>
                                            <DropdownMenuItem
                                                className="rounded-xl gap-2 text-destructive focus:text-destructive cursor-pointer font-bold text-xs uppercase tracking-wider"
                                                onClick={() => handleDelete(cls.id)}
                                            >
                                                <Trash2 className="w-4 h-4" /> Arquivar Turma
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-50 border border-slate-100">
                                        <GraduationCap className="w-4 h-4 text-slate-400" />
                                        <span className="text-xs font-bold text-slate-600">{cls.grade}</span>
                                    </div>
                                    <div className="flex items-center gap-2 p-2 rounded-2xl bg-slate-50 border border-slate-100">
                                        <Clock className="w-4 h-4 text-slate-400" />
                                        <span className="text-xs font-bold text-slate-600 uppercase tracking-tighter">{cls.shift}</span>
                                    </div>
                                </div>

                                <div className="space-y-3">
                                    <div className="flex items-center justify-between text-sm">
                                        <div className="flex items-center gap-2 text-slate-400">
                                            <Users className="w-4 h-4" />
                                            <span className="font-bold uppercase text-[10px] tracking-widest">Ocupação</span>
                                        </div>
                                        <span className="font-black text-slate-700">
                                            {cls._count?.enrollments || 0} / {cls.capacity}
                                        </span>
                                    </div>
                                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden shadow-inner">
                                        <div
                                            className={cn(
                                                "h-full transition-all duration-1000 ease-out rounded-full",
                                                ((cls._count?.enrollments || 0) / cls.capacity) > 0.9 ? "bg-rose-500" : "bg-primary"
                                            )}
                                            style={{ width: `${Math.min(100, ((cls._count?.enrollments || 0) / cls.capacity) * 100)}%` }}
                                        />
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <MapPin className="w-3.5 h-3.5 text-slate-300" />
                                        <span className="text-[11px] font-bold text-slate-500">
                                            {cls.room ? `${cls.room.name} (${cls.room.block || 'S/B'})` : 'Pendente'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="w-3.5 h-3.5 text-slate-300" />
                                        <span className="text-[11px] font-black text-slate-400">{cls.year}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Status Indicator */}
                            <div className="absolute top-4 right-14">
                                {!cls.active && <Badge variant="destructive" className="rounded-full px-2 py-0 text-[8px] font-black">ARQUIVADA</Badge>}
                            </div>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
