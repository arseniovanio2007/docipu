'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import Link from 'next/link'
import {
    ArrowLeft,
    DoorOpen,
    FlaskConical,
    MapPin,
    Users,
    AlignLeft,
    Check,
    Building2,
    Layers,
    Loader2,
    XCircle,
    Save
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export default function EditRoomPage() {
    const router = useRouter()
    const params = useParams()
    const id = params?.id as string

    const [loading, setLoading] = useState(false)
    const [fetching, setFetching] = useState(true)
    const [error, setError] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        name: '',
        type: 'NORMAL' as 'NORMAL' | 'LABORATORY',
        capacity: 30,
        description: '',
        block: '',
        floor: '',
        active: true,
    })

    useEffect(() => {
        if (!id) return
        const fetchRoom = async () => {
            try {
                const res = await fetch(`/api/rooms/${id}`)
                if (!res.ok) throw new Error('Falha ao carregar dados da sala')
                const data = await res.json()
                setFormData({
                    name: data.name || '',
                    type: data.type || 'NORMAL',
                    capacity: data.capacity || 30,
                    description: data.description || '',
                    block: data.block || '',
                    floor: data.floor || '',
                    active: data.active ?? true,
                })
            } catch (err) {
                setError('Não foi possível encontrar as informações desta sala.')
            } finally {
                setFetching(false)
            }
        }
        fetchRoom()
    }, [id])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const res = await fetch(`/api/rooms/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao atualizar sala')
            }

            router.push('/rooms')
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
                <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Carregando dados da sala...</p>
            </div>
        )
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black tracking-tight text-slate-900">Editar Sala Física</h1>
                    <p className="text-muted-foreground font-medium text-lg">Modifique as propriedades e configurações do espaço.</p>
                </div>
                <Link href="/rooms">
                    <Button variant="ghost" className="rounded-2xl gap-2 font-bold text-slate-500 hover:text-slate-900 transition-colors">
                        <ArrowLeft className="w-5 h-5" /> Cancelar
                    </Button>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Sidebar Info */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="p-8 border-none bg-indigo-950 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />

                        <div className="relative space-y-6 text-center">
                            <div className="h-20 w-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto shadow-inner border border-white/10">
                                {formData.type === 'LABORATORY' ?
                                    <FlaskConical className="h-10 w-10 text-primary" /> :
                                    <Building2 className="h-10 w-10 text-primary" />
                                }
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-black truncate">{formData.name || 'Sala'}</h3>
                                <p className="text-[10px] font-bold text-primary uppercase tracking-[0.2em]">
                                    ID: {id.substring(0, 8)}...
                                </p>
                            </div>

                            <div className="pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
                                <div className="text-center">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Tipo</p>
                                    <p className="text-sm font-black uppercase text-indigo-200">{formData.type}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Lugares</p>
                                    <p className="text-lg font-black">{formData.capacity}</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="p-6 bg-slate-50 rounded-3xl border border-slate-100 space-y-4">
                        <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400">Estado da Sala</Label>
                        <div className="flex items-center gap-4">
                            <button
                                type="button"
                                onClick={() => setFormData({ ...formData, active: !formData.active })}
                                className={cn(
                                    "flex-1 h-12 rounded-2xl font-black text-xs uppercase tracking-widest transition-all",
                                    formData.active ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-rose-50 text-rose-600 border border-rose-100"
                                )}
                            >
                                {formData.active ? 'Ativa' : 'Inativa'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Form Fields */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-none bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-xl border border-white/40 overflow-hidden ring-1 ring-slate-100">
                        <CardContent className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2 md:col-span-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Identificação</Label>
                                    <div className="relative group">
                                        <Input
                                            placeholder="Nome da sala"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            required
                                            className="h-14 rounded-2xl bg-white border-slate-200 focus:ring-4 focus:ring-primary/5 pl-12 font-bold transition-all"
                                        />
                                        <DoorOpen className="absolute left-4 top-4.5 w-5 h-5 text-slate-300 group-focus-within:text-primary transition-colors" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Tipo de Ambiente</Label>
                                    <select
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                                        className="w-full h-14 rounded-2xl bg-white border border-slate-200 px-4 font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary/5 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="NORMAL">Sala Normal</option>
                                        <option value="LABORATORY">Laboratório</option>
                                    </select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Lotação</Label>
                                    <div className="relative">
                                        <Input
                                            type="number"
                                            value={formData.capacity}
                                            onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                                            required
                                            className="h-14 rounded-2xl bg-white border-slate-200 pl-12 font-bold"
                                        />
                                        <Users className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Bloco</Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Bloco"
                                            value={formData.block}
                                            onChange={e => setFormData({ ...formData, block: e.target.value })}
                                            className="h-14 rounded-2xl bg-white border-slate-200 pl-12 font-bold"
                                        />
                                        <MapPin className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Andar</Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Ex: 1º"
                                            value={formData.floor}
                                            onChange={e => setFormData({ ...formData, floor: e.target.value })}
                                            className="h-14 rounded-2xl bg-white border-slate-200 pl-12 font-bold"
                                        />
                                        <Layers className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                <div className="space-y-2 md:col-span-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Descrição</Label>
                                    <div className="relative">
                                        <Textarea
                                            placeholder="Detalhes adicionais..."
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            className="min-h-[100px] rounded-2xl bg-white border-slate-200 pl-12 pt-4 font-medium"
                                        />
                                        <AlignLeft className="absolute left-4 top-4 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-rose-50 text-rose-600 rounded-2xl border border-rose-100 flex items-center gap-3">
                                    <XCircle className="w-5 h-5 shrink-0" />
                                    <p className="text-sm font-bold">{error}</p>
                                </div>
                            )}

                            <div className="flex justify-end gap-4 pt-4">
                                <Link href="/rooms">
                                    <Button type="button" variant="ghost" className="h-14 px-8 rounded-2xl font-bold text-slate-400 transition-all">
                                        Voltar
                                    </Button>
                                </Link>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="h-14 px-10 rounded-2xl bg-slate-900 border-b-4 border-slate-700 hover:border-slate-800 text-white font-black transition-all shadow-xl hover:shadow-2xl active:translate-y-1 active:border-b-0"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <><Save className="w-5 h-5 mr-3" /> Salvar Alterações</>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </div>
    )
}
