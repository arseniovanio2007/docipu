'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, ArrowLeft, BookOpen, Download, FileText, Calendar, Clock, GraduationCap, User, Info, Pencil, CheckCircle2, History, Share2, Printer } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type Grade = {
    id: string
    subject: string
    year: number
    period: string
    status: string
    observations?: string
    fileUrl?: string
    createdAt: string
    updatedAt: string
    class: {
        name: string
        course?: {
            name: string
        }
    }
    createdBy: {
        name: string
        role: string
    }
}

export default function GradeDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const router = useRouter()
    const [grade, setGrade] = useState<Grade | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchGrade = async () => {
            try {
                const token = localStorage.getItem('accessToken')
                const res = await fetch(`/api/grade/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (res.ok) {
                    const data = await res.json()
                    setGrade(data)
                } else {
                    router.push('/grades')
                }
            } catch (error) {
                console.error('Erro ao buscar pauta', error)
            } finally {
                setLoading(false)
            }
        }
        fetchGrade()
    }, [id, router])

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Autenticando e carregando registros oficiais...</p>
            </div>
        )
    }

    if (!grade) return null

    return (
        <div className="p-4 md:p-8 max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header / Actions */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="space-y-1">
                    <Link href="/grades" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2 font-bold group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Voltar ao Repositório
                    </Link>
                    <div className="flex items-center gap-4">
                        <h1 className="text-4xl font-black tracking-tight text-slate-900">
                            {grade.subject}
                        </h1>
                        <Badge className={cn(
                            "text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full",
                            grade.status === 'SIGNED' ? "bg-emerald-500 hover:bg-emerald-600" : "bg-amber-500 hover:bg-amber-600"
                        )}>
                            {grade.status === 'SIGNED' ? 'Publicado' : 'Pendente'}
                        </Badge>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="rounded-2xl h-12 gap-2 border-slate-200 bg-white/50 backdrop-blur-sm hover:bg-white shadow-sm">
                        <Printer className="w-4 h-4" /> Imprimir
                    </Button>
                    <Button variant="outline" className="rounded-2xl h-12 gap-2 border-slate-200 bg-white/50 backdrop-blur-sm hover:bg-white shadow-sm">
                        <Share2 className="w-4 h-4" /> Compartilhar
                    </Button>
                    <Link href={`/grades/${grade.id}/edit`}>
                        <Button className="rounded-2xl h-12 gap-2 shadow-lg shadow-primary/20">
                            <Pencil className="w-4 h-4" /> Editar Registro
                        </Button>
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Information Grid */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Main Details Card */}
                    <Card className="border-none shadow-2xl bg-white/40 backdrop-blur-md rounded-[32px] overflow-hidden">
                        <CardHeader className="p-8 pb-0 flex flex-row items-center justify-between">
                            <div className="space-y-1">
                                <CardTitle className="text-2xl font-bold flex items-center gap-2">
                                    <Info className="w-6 h-6 text-primary" />
                                    Especificações do Registro
                                </CardTitle>
                                <CardDescription className="text-base font-medium">Dados fundamentais da pauta acadêmica.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                <div className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 rounded-3xl bg-white/60 border border-white/40 shadow-sm transition-all hover:bg-white">
                                        <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl">
                                            <GraduationCap className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Curso / Oferta</p>
                                            <p className="font-bold text-slate-800 text-lg leading-tight">{grade.class.course?.name || 'Geral'}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4 p-4 rounded-3xl bg-white/60 border border-white/40 shadow-sm transition-all hover:bg-white">
                                        <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl">
                                            <BookOpen className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Turma Associada</p>
                                            <p className="font-bold text-slate-800 text-lg leading-tight">{grade.class.name}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-start gap-4 p-4 rounded-3xl bg-white/60 border border-white/40 shadow-sm transition-all hover:bg-white">
                                        <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
                                            <Calendar className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ano Letivo / Ciclo</p>
                                            <p className="font-bold text-slate-800 text-lg leading-tight">{grade.year}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-start gap-4 p-4 rounded-3xl bg-white/60 border border-white/40 shadow-sm transition-all hover:bg-white">
                                        <div className="p-3 bg-rose-50 text-rose-600 rounded-2xl">
                                            <Clock className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Etapa / Trimestre</p>
                                            <p className="font-bold text-slate-800 text-lg leading-tight">{grade.period}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-8 p-6 rounded-[24px] bg-slate-900 text-slate-300 space-y-3 relative overflow-hidden group">
                                <div className="absolute top-0 right-0 p-4 opacity-10 flex flex-col items-center">
                                    <FileText className="w-20 h-20 -rotate-12 transition-transform group-hover:rotate-0 duration-500" />
                                </div>
                                <h4 className="text-white font-bold flex items-center gap-2">
                                    <Info className="w-4 h-4 text-primary" />
                                    Observações Oficiais
                                </h4>
                                <p className="text-sm italic leading-relaxed font-medium">
                                    {grade.observations || 'Nenhuma observação especial registrada para esta pauta.'}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Audit Timeline */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl p-6">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                                <User className="w-4 h-4" /> Responsabilidade
                            </h3>
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center text-primary text-xl font-bold">
                                    {grade.createdBy.name.charAt(0)}
                                </div>
                                <div className="space-y-0.5">
                                    <p className="font-black text-slate-800 text-lg">{grade.createdBy.name}</p>
                                    <p className="text-xs font-bold text-primary uppercase tracking-tight">{grade.createdBy.role}</p>
                                </div>
                            </div>
                        </Card>

                        <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl p-6">
                            <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 mb-6 flex items-center gap-2">
                                <History className="w-4 h-4" /> Cronologia
                            </h3>
                            <div className="space-y-4">
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-emerald-400" />
                                    <p className="text-xs font-semibold text-slate-600">
                                        Criado em: <span className="text-slate-900">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(grade.createdAt))}</span>
                                    </p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-blue-400" />
                                    <p className="text-xs font-semibold text-slate-600">
                                        Última atualização: <span className="text-slate-900">{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long', timeStyle: 'short' }).format(new Date(grade.updatedAt))}</span>
                                    </p>
                                </div>
                            </div>
                        </Card>
                    </div>
                </div>

                {/* Sidebar - File & Quick Info */}
                <div className="space-y-8">
                    {/* Document Access */}
                    <Card className="border-none shadow-2xl bg-slate-900 rounded-[32px] overflow-hidden sticky top-8">
                        <div className="p-8 space-y-8">
                            <div className="bg-primary/20 w-fit p-4 rounded-3xl text-primary">
                                <FileText className="w-12 h-12" />
                            </div>
                            <div className="space-y-2">
                                <h3 className="text-2xl font-bold text-white">Documento Digital</h3>
                                <p className="text-slate-400 font-medium">Acesse a versão digitalizada deste registro acadêmico.</p>
                            </div>

                            {grade.fileUrl ? (
                                <div className="space-y-4 pt-4 border-t border-white/10">
                                    <div className="bg-white/5 rounded-2xl p-4 flex items-center gap-4">
                                        <div className="w-10 h-10 bg-emerald-500/20 text-emerald-500 rounded-xl flex items-center justify-center">
                                            <CheckCircle2 className="w-6 h-6" />
                                        </div>
                                        <div className="space-y-0.5 flex-1 min-w-0">
                                            <p className="text-white font-bold text-sm truncate">Arquivo Disponível</p>
                                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Integridade Verificada</p>
                                        </div>
                                    </div>
                                    <Button className="w-full h-14 rounded-2xl text-lg font-bold shadow-xl shadow-primary/30 transition-all hover:scale-[1.03] group" asChild>
                                        <a href={grade.fileUrl} target="_blank" rel="noopener noreferrer">
                                            <Download className="mr-2 h-6 w-6 group-hover:translate-y-1 transition-transform" />
                                            Baixar Pauta
                                        </a>
                                    </Button>
                                </div>
                            ) : (
                                <div className="bg-white/5 rounded-2xl p-6 text-center space-y-3 border border-dashed border-white/20">
                                    <p className="text-amber-500 font-bold text-sm">Arquivo Não Anexado</p>
                                    <p className="text-xs text-slate-500 leading-relaxed font-medium">Esta pauta ainda não possui um documento digital carregado no sistema.</p>
                                    <Link href={`/grades/${grade.id}/edit`}>
                                        <Button variant="link" className="text-primary font-bold p-0 h-auto">Carregar agora</Button>
                                    </Link>
                                </div>
                            )}
                        </div>
                        <div className="p-4 bg-white/5 border-t border-white/5 text-center">
                            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest flex items-center justify-center gap-2">
                                <LockIcon className="w-3 h-3" /> Sistema Criptografado
                            </p>
                        </div>
                    </Card>

                    {/* Stats / Quick Meta */}
                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl p-8 space-y-6">
                        <div className="space-y-1">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Ano Acadêmico</h4>
                            <p className="text-4xl font-black text-slate-900 tracking-tighter">{grade.year}</p>
                        </div>
                        <div className="w-full h-px bg-slate-100" />
                        <div className="space-y-1">
                            <h4 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Turma</h4>
                            <p className="text-xl font-bold text-slate-800">{grade.class.name}</p>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    )
}

function LockIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    )
}
