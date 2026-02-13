'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { ArrowLeft, FilePlus2, Play, Loader2, Info, AlertCircle, CheckCircle2, LayoutDashboard, FileBarChart, PieChart, Users, ClipboardList, Send, MessageSquare } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

const REPORT_TYPES = [
    {
        id: 'studentsByClass',
        label: 'Alunos por Turma',
        description: 'Lista detalhada de alunos matriculados em cada turma.',
        icon: Users,
        color: 'text-blue-500',
        bg: 'bg-blue-50'
    },
    {
        id: 'classesCapacity',
        label: 'Capacidade de Turmas',
        description: 'Análise de ocupação e vagas disponíveis por sala.',
        icon: LayoutDashboard,
        color: 'text-emerald-500',
        bg: 'bg-emerald-50'
    },
    {
        id: 'enrollmentsByYear',
        label: 'Matrículas por Ano',
        description: 'Relatório cronológico de novas matrículas e renovações.',
        icon: PieChart,
        color: 'text-amber-500',
        bg: 'bg-amber-50'
    },
    {
        id: 'documentsByStatus',
        label: 'Documentos por Status',
        description: 'Fluxo de documentos pendentes, aprovados e arquivados.',
        icon: ClipboardList,
        color: 'text-indigo-500',
        bg: 'bg-indigo-50'
    },
    {
        id: 'documentSendingsByStatus',
        label: 'Envios por Status',
        description: 'Log de entrega e processamento de envios externos.',
        icon: Send,
        color: 'text-rose-500',
        bg: 'bg-rose-50'
    },
    {
        id: 'messagesByConversation',
        label: 'Tráfego de Mensagens',
        description: 'Volume de comunicação interna por departamento.',
        icon: MessageSquare,
        color: 'text-purple-500',
        bg: 'bg-purple-50'
    },
]

export default function CreateReportPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)
    const [classes, setClasses] = useState<{ id: string, name: string }[]>([])

    // Form states
    const [selectedType, setSelectedType] = useState<string>('')
    const [year, setYear] = useState<string>(new Date().getFullYear().toString())
    const [classId, setClassId] = useState<string>('')

    useEffect(() => {
        fetchClasses()
    }, [])

    async function fetchClasses() {
        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch('/api/classRooms', {
                headers: { Authorization: `Bearer ${token}` }
            })
            if (res.ok) {
                const data = await res.json()
                setClasses(data)
            }
        } catch (err) {
            console.error('Erro ao carregar turmas:', err)
        }
    }

    async function handleGenerate(e: React.FormEvent) {
        e.preventDefault()
        if (!selectedType) {
            setError('Por favor, selecione um tipo de relatório.')
            return
        }

        setLoading(true)
        setError('')
        setSuccess(false)

        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch('/api/report', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    type: selectedType,
                    year: year ? parseInt(year) : undefined,
                    classId: classId || undefined,
                }),
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || 'Erro ao gerar relatório')
            }

            const report = await res.json()
            setSuccess(true)
            setTimeout(() => {
                router.push(`/reports/${report.id}`)
            }, 1000)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <Link href="/reports" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2 font-bold group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Voltar para o histórico
                        </Link>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                            <FilePlus2 className="w-10 h-10 text-primary" />
                            Novo Relatório Analítico
                        </h1>
                        <p className="text-muted-foreground text-lg font-medium">
                            Selecione os parâmetros para extração de dados inteligentes.
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Step 1: Select Type */}
                <div className="lg:col-span-2 space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 ml-2">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white text-sm">1</span>
                        Tipo de Relatório
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {REPORT_TYPES.map((type) => {
                            const Icon = type.icon
                            return (
                                <button
                                    key={type.id}
                                    onClick={() => setSelectedType(type.id)}
                                    className={cn(
                                        "relative flex flex-col items-start p-6 rounded-3xl border-2 transition-all duration-300 text-left group",
                                        selectedType === type.id
                                            ? "border-primary bg-primary/5 shadow-lg shadow-primary/10 ring-4 ring-primary/5"
                                            : "border-white/40 bg-white/40 hover:border-primary/20 hover:bg-white/60"
                                    )}
                                >
                                    <div className={cn("p-3 rounded-2xl mb-4 group-hover:scale-110 transition-transform", type.bg, type.color)}>
                                        <Icon className="w-6 h-6" />
                                    </div>
                                    <h3 className="font-bold text-slate-900 mb-1">{type.label}</h3>
                                    <p className="text-xs text-muted-foreground font-medium line-clamp-2 leading-relaxed">
                                        {type.description}
                                    </p>
                                    {selectedType === type.id && (
                                        <div className="absolute top-4 right-4 text-primary">
                                            <CheckCircle2 className="w-6 h-6" />
                                        </div>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* Step 2: Parameters */}
                <div className="space-y-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2 ml-2">
                        <span className="flex items-center justify-center w-8 h-8 rounded-full bg-primary text-white text-sm">2</span>
                        Parâmetros
                    </h2>
                    <Card className="border-none shadow-2xl bg-white/40 backdrop-blur-md overflow-hidden rounded-3xl sticky top-8">
                        <CardHeader className="border-b border-slate-100/50 p-6">
                            <CardTitle className="text-lg font-bold flex items-center gap-2">
                                <Info className="w-5 h-5 text-primary" />
                                Configuração
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-3">
                                <Label className="text-slate-700 font-bold ml-1">Ano Acadêmico</Label>
                                <Input
                                    type="number"
                                    value={year}
                                    onChange={(e) => setYear(e.target.value)}
                                    className="h-12 rounded-xl border-slate-200 bg-white shadow-sm"
                                    placeholder="Ex: 2024"
                                />
                            </div>

                            <div className="space-y-3">
                                <Label className="text-slate-700 font-bold ml-1">Filtrar por Turma (Opcional)</Label>
                                <Select value={classId} onValueChange={setClassId}>
                                    <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-white shadow-sm">
                                        <SelectValue placeholder="Todas as Turmas" />
                                    </SelectTrigger>
                                    <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                        <SelectItem value="all">Todas as Turmas</SelectItem>
                                        {classes.map((cls) => (
                                            <SelectItem key={cls.id} value={cls.id}>
                                                {cls.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="pt-4 space-y-4">
                                {error && (
                                    <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl flex items-center gap-3 animate-in shake duration-300">
                                        <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                        <p className="text-[10px] font-bold">{error}</p>
                                    </div>
                                )}

                                {success && (
                                    <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-2xl flex items-center gap-3 animate-in zoom-in duration-300">
                                        <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                                        <p className="text-[10px] font-bold">Relatório gerado! Redirecionando...</p>
                                    </div>
                                )}

                                <Button
                                    onClick={handleGenerate}
                                    disabled={loading || !selectedType || success}
                                    className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Processando...
                                        </>
                                    ) : (
                                        <>
                                            <Play className="w-5 h-5 fill-current" />
                                            Gerar Agora
                                        </>
                                    )}
                                </Button>
                                <p className="text-[10px] text-muted-foreground text-center font-medium px-4">
                                    O processamento pode levar alguns segundos dependendo do volume de dados.
                                </p>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
