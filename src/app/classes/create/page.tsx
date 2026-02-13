'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft,
    School,
    Users,
    Calendar,
    Clock,
    BookOpen,
    MapPin,
    Check,
    Loader2,
    AlertCircle,
    GraduationCap
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select'

export default function CreateClassPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Options from API
    const [courses, setCourses] = useState<{ id: string; name: string }[]>([])
    const [rooms, setRooms] = useState<{ id: string; name: string; block?: string }[]>([])

    const [formData, setFormData] = useState({
        name: '',
        grade: '',
        section: '',
        year: new Date().getFullYear(),
        shift: 'MANHÃ',
        capacity: 30,
        courseId: '',
        roomId: '',
    })

    useEffect(() => {
        const loadData = async () => {
            try {
                const [resCourses, resRooms] = await Promise.all([
                    fetch('/api/courses'),
                    fetch('/api/rooms')
                ])
                const [dataCourses, dataRooms] = await Promise.all([
                    resCourses.json(),
                    resRooms.json()
                ])
                setCourses(dataCourses)
                setRooms(dataRooms.filter((r: any) => r.active))
            } catch (err) {
                console.error(err)
                setError('Falha ao carregar opções do servidor.')
            } finally {
                setFetching(false)
            }
        }
        loadData()
    }, [])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.courseId) return setError('Selecione um curso')

        setLoading(true)
        setError(null)

        try {
            const res = await fetch('/api/classRooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao criar turma')
            }

            router.push('/classes')
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro inesperado')
        } finally {
            setLoading(false)
        }
    }

    if (fetching) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="h-10 w-10 animate-spin text-primary opacity-20" />
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Preparando ambiente...</p>
            </div>
        )
    }

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black tracking-tight text-slate-900">Nova Turma Acadêmica</h1>
                    <p className="text-muted-foreground font-medium text-lg">Defina a estrutura para um novo grupo de estudantes.</p>
                </div>
                <Link href="/classes">
                    <Button variant="ghost" className="rounded-2xl gap-2 font-bold text-slate-400 hover:text-slate-900 transition-colors">
                        <ArrowLeft className="w-5 h-5" /> Cancelar
                    </Button>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Right side inputs */}
                <div className="lg:col-span-8 space-y-6">
                    <Card className="border-none bg-white/60 backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/40 overflow-hidden ring-1 ring-slate-200/50">
                        <CardContent className="p-10 space-y-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Nome da Turma */}
                                <div className="space-y-2 md:col-span-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Nome de Exibição / Código</Label>
                                    <div className="relative group">
                                        <Input
                                            placeholder="Ex: 10ªA - INFO - 2024"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            required
                                            className="h-16 rounded-[1.5rem] bg-white border-2 border-slate-100 focus:border-primary/30 focus:ring-4 focus:ring-primary/5 pl-14 font-black text-slate-800 text-lg transition-all"
                                        />
                                        <School className="absolute left-5 top-5 w-6 h-6 text-slate-300 group-focus-within:text-primary transition-colors" />
                                    </div>
                                </div>

                                {/* Curso */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Curso / Especialidade</Label>
                                    <Select
                                        onValueChange={(val) => setFormData({ ...formData, courseId: val })}
                                        required
                                    >
                                        <SelectTrigger className="h-16 rounded-[1.5rem] bg-white border-2 border-slate-100 font-bold text-slate-700">
                                            <SelectValue placeholder="Selecionar curso..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl shadow-2xl border-white/20">
                                            {courses.map(course => (
                                                <SelectItem key={course.id} value={course.id} className="rounded-xl font-bold py-3">
                                                    {course.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Sala Física */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Alocação de Sala</Label>
                                    <Select
                                        onValueChange={(val) => setFormData({ ...formData, roomId: val })}
                                    >
                                        <SelectTrigger className="h-16 rounded-[1.5rem] bg-white border-2 border-slate-100 font-bold text-slate-700">
                                            <SelectValue placeholder="Escolher sala física..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl shadow-2xl border-white/20">
                                            {rooms.map(room => (
                                                <SelectItem key={room.id} value={room.id} className="rounded-xl font-bold py-3">
                                                    {room.name} {room.block && `(B${room.block})`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Classe/Nivel */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Nível / Classe</Label>
                                    <Input
                                        placeholder="Ex: 10ª Classe"
                                        value={formData.grade}
                                        onChange={e => setFormData({ ...formData, grade: e.target.value })}
                                        required
                                        className="h-14 rounded-2xl bg-white border-2 border-slate-100 font-bold"
                                    />
                                </div>

                                {/* Secção */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Turma / Secção</Label>
                                    <Input
                                        placeholder="Ex: A"
                                        value={formData.section}
                                        onChange={e => setFormData({ ...formData, section: e.target.value })}
                                        required
                                        className="h-14 rounded-2xl bg-white border-2 border-slate-100 font-bold"
                                    />
                                </div>

                                {/* Turno */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Período / Turno</Label>
                                    <Select
                                        defaultValue={formData.shift}
                                        onValueChange={(val: any) => setFormData({ ...formData, shift: val })}
                                    >
                                        <SelectTrigger className="h-14 rounded-2xl bg-white border-2 border-slate-100 font-bold">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl">
                                            <SelectItem value="MANHÃ" className="font-bold">Manhã</SelectItem>
                                            <SelectItem value="TARDE" className="font-bold">Tarde</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Lotação */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Vagas Disponíveis</Label>
                                    <Input
                                        type="number"
                                        value={formData.capacity}
                                        onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                                        required
                                        className="h-14 rounded-2xl bg-white border-2 border-slate-100 font-black text-primary"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="p-5 bg-rose-50 text-rose-600 rounded-[1.5rem] border border-rose-100 flex items-center gap-4 animate-in slide-in-from-left-2 transition-all">
                                    <AlertCircle className="w-6 h-6 shrink-0" />
                                    <p className="text-sm font-black">{error}</p>
                                </div>
                            )}

                            <div className="flex justify-end gap-5 pt-6">
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="h-16 px-12 rounded-[1.5rem] bg-slate-900 border-b-4 border-slate-700 hover:border-slate-800 hover:bg-slate-800 text-white font-black text-lg transition-all shadow-2xl active:translate-y-1 active:border-b-0"
                                >
                                    {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Check className="w-6 h-6 mr-3" /> Criar Turma</>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Info Sidebar */}
                <div className="lg:col-span-4 space-y-6">
                    <Card className="p-8 rounded-[2.5rem] bg-gradient-to-br from-indigo-600 to-indigo-800 text-white shadow-2xl border-none relative overflow-hidden group">
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl opacity-50 group-hover:scale-150 transition-transform duration-1000" />

                        <div className="relative space-y-8">
                            <div className="h-16 w-16 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-xl border border-white/20">
                                <GraduationCap className="h-8 w-8 text-white" />
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-2xl font-black">Resumo da Turma</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-indigo-100 p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Ano Letivo</span>
                                        <span className="font-black text-xl">{formData.year}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-indigo-100 p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Turno</span>
                                        <Badge variant="secondary" className="bg-indigo-400 text-white border-none font-black">{formData.shift}</Badge>
                                    </div>
                                </div>
                            </div>

                            <div className="p-4 bg-black/20 rounded-2xl text-[11px] leading-relaxed font-medium text-indigo-100 italic">
                                "As turmas são a base da organização acadêmica. Garante que os limites de lotação respeitem a capacidade física da sala selecionada."
                            </div>
                        </div>
                    </Card>
                </div>
            </form>
        </div>
    )
}
