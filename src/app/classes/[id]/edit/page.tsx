'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft,
    School,
    Users,
    Calendar,
    Clock,
    MapPin,
    Check,
    Loader2,
    AlertCircle,
    GraduationCap,
    Save,
    Trash2
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export default function EditClassPage() {
    const router = useRouter()
    const params = useParams()
    const id = params?.id as string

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
        active: true
    })

    useEffect(() => {
        if (!id) return
        const loadData = async () => {
            try {
                const [resCourses, resRooms, resClass] = await Promise.all([
                    fetch('/api/courses'),
                    fetch('/api/rooms'),
                    fetch(`/api/classRooms/${id}`)
                ])

                if (!resClass.ok) throw new Error('Não foi possível encontrar esta turma')

                const [dataCourses, dataRooms, dataClass] = await Promise.all([
                    resCourses.json(),
                    resRooms.json(),
                    resClass.json()
                ])

                setCourses(dataCourses)
                setRooms(dataRooms.filter((r: any) => r.active || r.id === dataClass.roomId))

                setFormData({
                    name: dataClass.name || '',
                    grade: dataClass.grade || '',
                    section: dataClass.section || '',
                    year: dataClass.year || new Date().getFullYear(),
                    shift: dataClass.shift || 'MANHÃ',
                    capacity: dataClass.capacity || 30,
                    courseId: dataClass.courseId || '',
                    roomId: dataClass.roomId || '',
                    active: dataClass.active ?? true
                })
            } catch (err) {
                console.error(err)
                setError('Ocorreu um erro ao carregar os dados da turma.')
            } finally {
                setFetching(false)
            }
        }
        loadData()
    }, [id])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const res = await fetch(`/api/classRooms/${id}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao atualizar turma')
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
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Abrindo configurações...</p>
            </div>
        )
    }

    return (
        <div className="p-6 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black tracking-tight text-slate-900">Configurações da Turma</h1>
                    <p className="text-muted-foreground font-medium text-lg">Atualize os detalhes acadêmicos e técnicos da {formData.name}.</p>
                </div>
                <Link href="/classes">
                    <Button variant="ghost" className="rounded-2xl gap-2 font-bold text-slate-400 hover:text-slate-900 transition-colors">
                        <ArrowLeft className="w-5 h-5" /> Voltar
                    </Button>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <div className="lg:col-span-8 space-y-6">
                    <Card className="border-none bg-white/60 backdrop-blur-2xl rounded-[3rem] shadow-2xl border border-white/40 overflow-hidden ring-1 ring-slate-100">
                        <CardContent className="p-10 space-y-10">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Nome da Turma */}
                                <div className="space-y-2 md:col-span-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-400 ml-1">Identificação da Turma</Label>
                                    <div className="relative group">
                                        <Input
                                            placeholder="Ex: 10ªA"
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
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Curso</Label>
                                    <Select
                                        value={formData.courseId}
                                        onValueChange={(val) => setFormData({ ...formData, courseId: val })}
                                    >
                                        <SelectTrigger className="h-16 rounded-[1.5rem] bg-white border-2 border-slate-100 font-bold">
                                            <SelectValue placeholder="Selecionar curso..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl shadow-2xl border-white/20">
                                            {courses.map(course => (
                                                <SelectItem key={course.id} value={course.id} className="rounded-xl font-bold py-3 text-sm">
                                                    {course.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Sala Física */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Sala Alocada</Label>
                                    <Select
                                        value={formData.roomId}
                                        onValueChange={(val) => setFormData({ ...formData, roomId: val })}
                                    >
                                        <SelectTrigger className="h-16 rounded-[1.5rem] bg-white border-2 border-slate-100 font-bold">
                                            <SelectValue placeholder="Escolher sala..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-2xl shadow-2xl border-white/20">
                                            {rooms.map(room => (
                                                <SelectItem key={room.id} value={room.id} className="rounded-xl font-bold py-3 text-sm">
                                                    {room.name} {room.block && `(B${room.block})`}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                {/* Classe */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Nível / Ciclo</Label>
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
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Período Letivo</Label>
                                    <Select
                                        value={formData.shift}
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
                                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-slate-400 ml-1">Capacidade Total</Label>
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
                                <div className="p-5 bg-rose-50 text-rose-600 rounded-[1.5rem] border border-rose-100 flex items-center gap-4">
                                    <AlertCircle className="w-6 h-6 shrink-0" />
                                    <p className="text-sm font-black">{error}</p>
                                </div>
                            )}

                            <div className="flex justify-between items-center gap-5 pt-6">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setFormData({ ...formData, active: !formData.active })}
                                    className={cn(
                                        "h-16 px-8 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
                                        formData.active ? "bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border-none" : "bg-slate-100 text-slate-400 hover:bg-slate-200 border-none"
                                    )}
                                >
                                    {formData.active ? 'Turma Ativa' : 'Arquivada'}
                                </Button>

                                <div className="flex gap-4">
                                    <Button
                                        type="submit"
                                        disabled={loading}
                                        className="h-16 px-12 rounded-[1.5rem] bg-indigo-600 border-b-4 border-indigo-800 hover:border-indigo-900 hover:bg-indigo-700 text-white font-black text-lg transition-all shadow-xl active:translate-y-1 active:border-b-0"
                                    >
                                        {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <><Save className="w-6 h-6 mr-3" /> Atualizar Turma</>}
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Status */}
                <div className="lg:col-span-4 space-y-6">
                    <Card className="p-8 rounded-[2.5rem] bg-slate-900 text-white shadow-2xl border-none relative overflow-hidden group">
                        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-white/10 rounded-full blur-3xl opacity-50 transition-transform duration-1000 group-hover:scale-150" />

                        <div className="relative space-y-8">
                            <div className="h-16 w-16 bg-white/10 rounded-3xl flex items-center justify-center border border-white/10">
                                <GraduationCap className="h-8 w-8 text-primary" />
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-2xl font-black">Histórico da Turma</h3>
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between text-slate-300 p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <span className="text-[10px] font-black uppercase tracking-widest">Ano Letivo</span>
                                        <span className="font-black text-xl text-white">{formData.year}</span>
                                    </div>
                                    <div className="flex items-center justify-between text-slate-300 p-4 bg-white/5 rounded-2xl border border-white/5">
                                        <span className="text-[10px] font-black uppercase tracking-widest">ID do Sistema</span>
                                        <span className="text-[10px] font-mono text-primary">{id.substring(0, 12)}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10">
                                <p className="text-[11px] leading-relaxed font-medium text-slate-400 italic">
                                    Qualquer alteração na lotação ou alocação de sala pode afetar a disponibilidade de vagas para novos alunos.
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>
            </form>
        </div>
    )
}
