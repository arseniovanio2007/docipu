'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
    XCircle
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

export default function CreateRoomPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const [formData, setFormData] = useState({
        name: '',
        type: 'NORMAL' as 'NORMAL' | 'LABORATORY',
        capacity: 30,
        description: '',
        block: '',
        floor: '',
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        try {
            const res = await fetch('/api/rooms', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao criar sala')
            }

            router.push('/rooms')
            router.refresh()
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro inesperado')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-6 max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex justify-between items-center">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black tracking-tight text-slate-900">Nova Sala Física</h1>
                    <p className="text-muted-foreground font-medium">Cadastre um novo espaço de ensino ou laboratório.</p>
                </div>
                <Link href="/rooms">
                    <Button variant="ghost" className="rounded-2xl gap-2 font-bold text-slate-500 hover:text-slate-900">
                        <ArrowLeft className="w-5 h-5" /> Voltar
                    </Button>
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Side: Illustration / Quick Info */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="p-8 border-none bg-slate-900 text-white rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />

                        <div className="relative space-y-6 text-center">
                            <div className="h-20 w-20 bg-white/10 rounded-3xl flex items-center justify-center mx-auto shadow-inner border border-white/10">
                                {formData.type === 'LABORATORY' ?
                                    <FlaskConical className="h-10 w-10 text-primary" /> :
                                    <Building2 className="h-10 w-10 text-primary" />
                                }
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-xl font-black">{formData.name || 'Nova Sala'}</h3>
                                <p className="text-xs font-bold text-white/50 uppercase tracking-widest">
                                    {formData.type === 'LABORATORY' ? 'Laboratório' : 'Sala Normal'}
                                </p>
                            </div>

                            <div className="pt-6 border-t border-white/10 grid grid-cols-2 gap-4">
                                <div className="text-center">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Capacidade</p>
                                    <p className="text-lg font-black">{formData.capacity}</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-tighter">Estado</p>
                                    <p className="text-lg font-black text-primary">Inativo</p>
                                </div>
                            </div>
                        </div>
                    </Card>

                    <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100">
                        <p className="text-xs font-bold text-amber-700 uppercase tracking-widest mb-2 flex items-center gap-2">
                            💡 Atenção
                        </p>
                        <p className="text-[11px] text-amber-600 leading-relaxed font-medium">
                            Certifique-se de que o nome da sala é único para evitar confusões na alocação de turmas e horários.
                        </p>
                    </div>
                </div>

                {/* Right Side: Form Fields */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-none bg-white/60 backdrop-blur-xl rounded-[2.5rem] shadow-xl border border-white/40 overflow-hidden">
                        <CardContent className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Nome da Sala */}
                                <div className="space-y-2 md:col-span-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Identificação da Sala</Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Ex: Sala 102 - Laboratório de Química"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                            required
                                            className="h-14 rounded-2xl bg-white/50 border-slate-200/60 focus:bg-white focus:ring-4 focus:ring-primary/10 pl-12 font-bold text-slate-700 transition-all"
                                        />
                                        <DoorOpen className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                {/* Tipo de Sala */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Tipo de Ambiente</Label>
                                    <select
                                        value={formData.type}
                                        onChange={e => setFormData({ ...formData, type: e.target.value as any })}
                                        className="w-full h-14 rounded-2xl bg-white/50 border border-slate-200/60 px-4 font-bold text-slate-700 outline-none focus:ring-4 focus:ring-primary/10 transition-all appearance-none cursor-pointer"
                                    >
                                        <option value="NORMAL">Sala Classica</option>
                                        <option value="LABORATORY">Laboratório Especializado</option>
                                    </select>
                                </div>

                                {/* Lotação */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Lotação Máxima</Label>
                                    <div className="relative">
                                        <Input
                                            type="number"
                                            placeholder="Ex: 30"
                                            value={formData.capacity}
                                            onChange={e => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                                            required
                                            className="h-14 rounded-2xl bg-white/50 border-slate-200/60 pl-12 font-bold text-slate-700 transition-all"
                                        />
                                        <Users className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                {/* Bloco */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Bloco / Edifício</Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Ex: A"
                                            value={formData.block}
                                            onChange={e => setFormData({ ...formData, block: e.target.value })}
                                            className="h-14 rounded-2xl bg-white/50 border-slate-200/60 pl-12 font-bold text-slate-700 transition-all"
                                        />
                                        <MapPin className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                {/* Andar */}
                                <div className="space-y-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Piso / Andar</Label>
                                    <div className="relative">
                                        <Input
                                            placeholder="Ex: 1º"
                                            value={formData.floor}
                                            onChange={e => setFormData({ ...formData, floor: e.target.value })}
                                            className="h-14 rounded-2xl bg-white/50 border-slate-200/60 pl-12 font-bold text-slate-700 transition-all"
                                        />
                                        <Layers className="absolute left-4 top-4.5 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>

                                {/* Descrição */}
                                <div className="space-y-2 md:col-span-2">
                                    <Label className="text-[11px] font-black uppercase tracking-widest text-slate-400 ml-1">Observações Adicionais</Label>
                                    <div className="relative">
                                        <Textarea
                                            placeholder="Descreva detalhes sobre equipamentos ou recursos disponíveis..."
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                            className="min-h-[120px] rounded-2xl bg-white/50 border-slate-200/60 pl-12 pt-4 font-medium text-slate-700 transition-all focus:bg-white"
                                        />
                                        <AlignLeft className="absolute left-4 top-4 w-5 h-5 text-slate-300" />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex items-center gap-3 animate-shake">
                                    <XCircle className="w-5 h-5" />
                                    <p className="text-sm font-bold">{error}</p>
                                </div>
                            )}

                            <div className="flex justify-end gap-4 pt-4">
                                <Link href="/rooms">
                                    <Button type="button" variant="ghost" className="h-14 px-8 rounded-2xl font-bold text-slate-400 hover:text-slate-600 transition-all">
                                        Descartar
                                    </Button>
                                </Link>
                                <Button
                                    type="submit"
                                    disabled={loading}
                                    className="h-14 px-10 rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-black transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 active:scale-95"
                                >
                                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5 mr-2" /> Registar Sala</>}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </form>
        </div>
    )
}
