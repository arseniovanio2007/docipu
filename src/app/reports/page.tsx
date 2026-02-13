'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, FileBarChart, Calendar, User as UserIcon, Download, Eye, Loader2, Filter, FileText, TrendingUp, History, MoreVertical } from 'lucide-react'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface Report {
    id: string
    type: string
    year: number | null
    createdAt: string
    createdBy: {
        name: string
        role: string
    }
}

export default function ReportsPage() {
    const [reports, setReports] = useState<Report[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')

    useEffect(() => {
        fetchReports()
    }, [])

    async function fetchReports() {
        setLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch('/api/report', {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!res.ok) throw new Error('Erro ao carregar relatórios')
            const data = await res.json()
            setReports(data)
        } catch (err: any) {
            setError(err.message)
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    const filteredReports = reports.filter(report =>
        report.type.toLowerCase().includes(searchTerm.toLowerCase())
    )

    const getReportBadge = (type: string) => {
        const labels: Record<string, string> = {
            'studentsByClass': 'Alunos por Turma',
            'classesCapacity': 'Capacidade de Turmas',
            'enrollmentsByYear': 'Matrículas por Ano',
            'documentsByStatus': 'Documentos por Status',
            'documentSendingsByStatus': 'Envios por Status',
            'messagesByConversation': 'Tráfego de Mensagens',
        }
        return labels[type] || type
    }

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-700">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-blue-500/5 rounded-full translate-y-1/2 blur-2xl pointer-events-none" />

                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-6">
                        <div className="p-4 bg-primary/10 rounded-2xl text-primary shadow-inner">
                            <FileBarChart className="w-10 h-10" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-4xl font-black tracking-tight text-slate-900">
                                Relatórios Analíticos
                            </h1>
                            <p className="text-muted-foreground text-lg max-w-xl font-medium">
                                Visualize e gere relatórios estatísticos detalhados da instituição.
                            </p>
                        </div>
                    </div>

                    <Link href="/reports/create">
                        <Button className="h-14 px-8 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all group">
                            <Plus className="mr-2 h-6 w-6 group-hover:rotate-90 transition-transform duration-300" />
                            Gerar Relatório
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Content Section */}
            <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden rounded-3xl">
                <CardHeader className="border-b border-slate-100/50 p-8 bg-white/20">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div className="space-y-1">
                            <CardTitle className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                                <History className="w-6 h-6 text-primary" />
                                Histórico de Relatórios
                            </CardTitle>
                            <CardDescription className="text-base font-medium">
                                Lista de todos os relatórios gerados recentemente.
                            </CardDescription>
                        </div>
                        <div className="relative w-full md:w-96 group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                <Search className="h-5 w-5 text-muted-foreground group-focus-within:text-primary transition-colors" />
                            </div>
                            <Input
                                placeholder="Filtrar por tipo de relatório..."
                                className="pl-12 h-14 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-primary focus:border-primary transition-all text-lg"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-8">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-12 h-12 text-primary animate-spin" />
                            <p className="text-muted-foreground animate-pulse font-medium text-lg">Buscando relatórios...</p>
                        </div>
                    ) : error ? (
                        <div className="p-12 text-center text-red-500 font-medium bg-red-50/50 rounded-2xl border border-red-100">
                            <p className="text-lg">{error}</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredReports.map((report) => (
                                <Card key={report.id} className="group relative overflow-hidden border-none shadow-lg bg-white/60 hover:bg-white hover:shadow-2xl transition-all duration-500 rounded-3xl">
                                    <div className="absolute top-0 left-0 w-2 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
                                    <CardContent className="p-6 space-y-4">
                                        <div className="flex items-start justify-between">
                                            <div className="p-3 bg-primary/5 rounded-2xl text-primary group-hover:scale-110 transition-transform">
                                                <TrendingUp className="w-6 h-6" />
                                            </div>
                                            <Badge variant="outline" className="rounded-lg bg-slate-50 border-slate-100 text-slate-500 font-bold uppercase text-[9px] tracking-wider">
                                                ID: {report.id.split('-')[0]}
                                            </Badge>
                                        </div>

                                        <div className="space-y-1">
                                            <h3 className="font-black text-slate-800 text-xl leading-tight">
                                                {getReportBadge(report.type)}
                                            </h3>
                                            <p className="text-xs text-muted-foreground font-semibold flex items-center gap-1.5">
                                                <Calendar className="w-3 h-3" />
                                                Gerado em {new Date(report.createdAt).toLocaleString('pt-BR')}
                                            </p>
                                        </div>

                                        <div className="pt-4 border-t border-slate-100">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 border border-slate-200">
                                                    <UserIcon className="w-5 h-5" />
                                                </div>
                                                <div className="space-y-0.5">
                                                    <p className="text-xs font-bold text-slate-700">{report.createdBy.name}</p>
                                                    <Badge variant="secondary" className="text-[9px] px-1.5 py-0 rounded bg-slate-100 text-slate-500 font-bold">
                                                        {report.createdBy.role}
                                                    </Badge>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pt-2">
                                            <Link href={`/reports/${report.id}`} className="flex-1">
                                                <Button variant="secondary" className="w-full rounded-xl font-bold bg-slate-100 hover:bg-primary hover:text-white transition-all gap-2">
                                                    <Eye className="w-4 h-4" />
                                                    Visualizar
                                                </Button>
                                            </Link>
                                            <Button variant="ghost" size="icon" className="rounded-xl border border-slate-100">
                                                <Download className="w-4 h-4 text-slate-400" />
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                            {filteredReports.length === 0 && (
                                <div className="col-span-full py-20 text-center">
                                    <div className="max-w-xs mx-auto space-y-4">
                                        <div className="p-6 bg-slate-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto">
                                            <FileText className="w-10 h-10 text-slate-200" />
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-slate-500 font-bold text-lg">Nenhum relatório</p>
                                            <p className="text-muted-foreground text-sm font-medium">Parece que ainda não foram gerados relatórios com este filtro.</p>
                                        </div>
                                        <Button variant="outline" className="rounded-xl font-bold" onClick={() => setSearchTerm('')}>
                                            Limpar Pesquisa
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
