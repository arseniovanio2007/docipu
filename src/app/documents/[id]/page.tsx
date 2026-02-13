'use client'

import { useEffect, useState, use } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, FileText, Printer, Download, Calendar, User as UserIcon, Tag, AlertCircle, Info, ChevronRight, Share2, Shield, Loader2, Files } from 'lucide-react'
import Link from 'next/link'
import { Document, User } from '@/generated/prisma/client'
import { cn } from '@/lib/utils'

interface DocumentDetail extends Document {
    sender: User
    student?: { fullName: string }
}

export default function DocumentDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const [document, setDocument] = useState<DocumentDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchDocument()
    }, [id])

    async function fetchDocument() {
        setLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch(`/api/documents/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!res.ok) throw new Error('Documento não encontrado')
            const data = await res.json()
            setDocument(data)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Carregando detalhes do documento...</p>
            </div>
        )
    }

    if (error || !document) {
        return (
            <div className="p-8 max-w-2xl mx-auto mt-10">
                <div className="bg-rose-50 border border-rose-100 p-8 rounded-3xl text-center space-y-4">
                    <AlertCircle className="w-16 h-16 text-rose-500 mx-auto" />
                    <h2 className="text-2xl font-bold text-rose-900">Erro ao carregar</h2>
                    <p className="text-rose-700 font-medium">{error || 'Documento não encontrado'}</p>
                    <Link href="/documents">
                        <Button className="mt-4 rounded-xl font-bold">Voltar para a Lista</Button>
                    </Link>
                </div>
            </div>
        )
    }

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case 'HIGH':
            case 'URGENT': return 'bg-rose-100 text-rose-700 border-rose-200'
            case 'NORMAL': return 'bg-blue-100 text-blue-700 border-blue-200'
            case 'LOW': return 'bg-slate-100 text-slate-700 border-slate-200'
            default: return 'bg-slate-100 text-slate-700 border-slate-200'
        }
    }

    const getPriorityLabel = (priority: string) => {
        switch (priority) {
            case 'LOW': return 'BAIXA'
            case 'NORMAL': return 'NORMAL'
            case 'HIGH': return 'ALTA'
            case 'URGENT': return 'URGENTE'
            default: return priority
        }
    }

    const getCategoryLabel = (category: string) => {
        const labels: Record<string, string> = {
            'HISTORICO_ESCOLAR': 'Histórico Escolar',
            'DECLARACAO_MATRICULA': 'Declaração de Matrícula',
            'ATESTADO_MEDICO': 'Atestado Médico',
            'CERTIFICADO_CONCLUSAO': 'Certificado de Conclusão',
            'BOLETIM': 'Boletim',
            'TRANSFERENCIA': 'Transferência',
            'ADMINISTRATIVO': 'Administrativo',
            'FINANCEIRO': 'Financeiro',
            'OUTROS': 'Outros',
        }
        return labels[category] || category.replace(/_/g, ' ')
    }

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <Link href="/documents" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2 font-bold group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Voltar para o repositório
                        </Link>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-xl text-primary">
                                <FileText className="w-8 h-8" />
                            </div>
                            {document.title}
                        </h1>
                        <p className="text-muted-foreground text-lg font-medium flex items-center gap-2">
                            <Shield className="w-4 h-4" />
                            Documento Auditado • ID Central: {document.id.split('-')[0].toUpperCase()}
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Button
                            variant="outline"
                            className="h-12 px-6 rounded-xl font-bold border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2"
                            onClick={() => window.print()}
                        >
                            <Printer className="w-4 h-4" /> Imprimir
                        </Button>
                        {document.fileUrl && (
                            <Button className="h-12 px-8 rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all flex items-center gap-2" asChild>
                                <a href={document.fileUrl} target="_blank" rel="noopener noreferrer">
                                    <Download className="w-4 h-4" /> Baixar PDF
                                </a>
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Content */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden rounded-3xl">
                        <CardHeader className="border-b border-slate-100/50 p-8">
                            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Info className="w-5 h-5 text-primary" />
                                Informações Técnicas
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Assunto / Referência</span>
                                    <p className="text-lg font-bold text-slate-800 bg-white/50 p-4 rounded-2xl border border-slate-100 shadow-sm">{document.subject}</p>
                                </div>
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Responsável pelo Arquivamento</span>
                                    <div className="flex items-center gap-3 bg-white/50 p-4 rounded-2xl border border-slate-100 shadow-sm">
                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {document.sender.name.charAt(0)}
                                        </div>
                                        <div>
                                            <p className="font-bold text-slate-800">{document.sender.name}</p>
                                            <p className="text-xs text-muted-foreground font-medium">{document.sender.email}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {document.content && (
                                <div className="space-y-2">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground ml-1">Observações do Arquivo</span>
                                    <div className="bg-slate-900/5 text-slate-700 p-6 rounded-2xl text-sm font-medium leading-relaxed whitespace-pre-wrap border border-slate-200/50 italic">
                                        "{document.content}"
                                    </div>
                                </div>
                            )}

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-primary/5 rounded-2xl border border-primary/10">
                                <div className="space-y-1 text-center border-r border-primary/10 last:border-0">
                                    <span className="text-[10px] font-bold uppercase text-primary/60 tracking-widest">Categoria</span>
                                    <p className="font-bold text-primary">{getCategoryLabel(document.category)}</p>
                                </div>
                                <div className="space-y-1 text-center border-r border-primary/10 last:border-0">
                                    <span className="text-[10px] font-bold uppercase text-primary/60 tracking-widest">Prioridade</span>
                                    <Badge variant="outline" className={cn("mt-1", getPriorityColor(document.priority))}>
                                        {getPriorityLabel(document.priority)}
                                    </Badge>
                                </div>
                                <div className="space-y-1 text-center border-r border-primary/10 last:border-0">
                                    <span className="text-[10px] font-bold uppercase text-primary/60 tracking-widest">Data</span>
                                    <p className="font-bold text-slate-700">{new Date(document.createdAt).toLocaleDateString('pt-BR')}</p>
                                </div>
                                <div className="space-y-1 text-center">
                                    <span className="text-[10px] font-bold uppercase text-primary/60 tracking-widest">Status</span>
                                    <p className="font-bold text-emerald-600">ARQUIVADO</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Actions/Info */}
                <div className="space-y-8">
                    <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden rounded-3xl relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <Share2 className="w-5 h-5" />
                                Rastreabilidade
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-6">
                            <p className="text-slate-400 text-sm font-medium">
                                Este documento está registrado no histórico permanente da instituição.
                            </p>
                            <div className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-500 mt-1">
                                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Último Acesso</p>
                                        <p className="text-sm font-bold">Hoje às {new Date().getHours()}:{new Date().getMinutes()}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-500 mt-1">
                                        <div className="w-2 h-2 rounded-full bg-blue-500" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold uppercase tracking-widest text-slate-500">Localização</p>
                                        <p className="text-sm font-bold">Nuvem Governamental IPU</p>
                                    </div>
                                </div>
                            </div>
                            <Button variant="secondary" className="w-full bg-white/10 hover:bg-white/20 border-white/10 text-white font-bold h-12 rounded-xl">
                                Ver Log de Auditoria
                            </Button>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <Tag className="w-5 h-5 text-primary" />
                                Tags / Metadados
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-4">
                            <div className="flex flex-wrap gap-2">
                                <Badge variant="secondary" className="bg-white/60 text-slate-600 border-slate-100">#academico</Badge>
                                <Badge variant="secondary" className="bg-white/60 text-slate-600 border-slate-100">#oficial</Badge>
                                <Badge variant="secondary" className="bg-white/60 text-slate-600 border-slate-100">#v2024</Badge>
                                {document.student && <Badge variant="secondary" className="bg-blue-50 text-blue-600 border-blue-100 italic">#{document.student.fullName.split(' ')[0].toLowerCase()}</Badge>}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
