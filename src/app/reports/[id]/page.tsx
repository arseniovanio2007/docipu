'use client'

import { useEffect, useState, use } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Printer, Download, Calendar, User as UserIcon, FileText, AlertCircle, Loader2, FileBarChart, Filter, Share2, Shield, Info } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface ReportDetail {
    id: string
    type: string
    year: number | null
    data: any
    createdAt: string
    createdBy: {
        name: string
        role: string
    }
}

export default function ReportDetailsPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const [report, setReport] = useState<ReportDetail | null>(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchReport()
    }, [id])

    async function fetchReport() {
        setLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch(`/api/report/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            })
            if (!res.ok) throw new Error('Relatório não encontrado')
            const data = await res.json()
            setReport(data)
        } catch (err: any) {
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    const renderReportData = () => {
        if (!report) return null

        switch (report.type) {
            case 'studentsByClass':
                return (
                    <div className="space-y-8">
                        {report.data.map((cls: any) => (
                            <Card key={cls.id} className="border-none shadow-md bg-white/40 overflow-hidden rounded-2xl">
                                <CardHeader className="bg-slate-50/50 p-6 flex flex-row items-center justify-between border-b border-slate-100">
                                    <div>
                                        <CardTitle className="text-xl font-bold flex items-center gap-2">
                                            {cls.name} <Badge variant="secondary" className="bg-primary/10 text-primary">{cls.grade}ª {cls.section}</Badge>
                                        </CardTitle>
                                        <CardDescription className="font-medium">{cls.shift} • {cls.year}</CardDescription>
                                    </div>
                                    <Badge variant="outline" className="text-[10px] font-bold uppercase">{cls.totalStudents} Alunos</Badge>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <Table>
                                        <TableHeader className="bg-slate-50/30">
                                            <TableRow className="hover:bg-transparent border-slate-100">
                                                <TableHead className="px-6 h-12 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Nº Processo</TableHead>
                                                <TableHead className="h-12 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Nome Completo</TableHead>
                                                <TableHead className="h-12 text-slate-500 font-bold uppercase text-[10px] tracking-widest">Nº Matrícula</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {cls.students.map((student: any) => (
                                                <TableRow key={student.id} className="hover:bg-white/60 transition-colors border-slate-100">
                                                    <TableCell className="px-6 py-3 font-mono text-xs">{student.processNumber}</TableCell>
                                                    <TableCell className="py-3 font-bold text-slate-800">{student.fullName}</TableCell>
                                                    <TableCell className="py-3 text-sm text-muted-foreground">{student.registration}</TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )

            case 'classesCapacity':
                return (
                    <Card className="border-none shadow-xl bg-white/40 overflow-hidden rounded-3xl">
                        <CardContent className="p-0">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow className="hover:bg-transparent border-slate-100">
                                        <TableHead className="px-8 h-14 text-slate-500 font-bold uppercase text-xs tracking-widest">Turma / Sala</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest">Ocupação</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest">Status</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest text-right px-8">Vagas Livres</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {report.data.map((cls: any) => (
                                        <TableRow key={cls.id} className="group hover:bg-white/60 transition-colors border-slate-100">
                                            <TableCell className="px-8 py-4 font-bold text-slate-800">
                                                {cls.name} ({cls.grade}ª {cls.section})
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <div className="flex items-center gap-3 w-48">
                                                    <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                                                        <div
                                                            className={cn("h-full transition-all duration-1000",
                                                                cls.usagePercent > 90 ? "bg-rose-500" :
                                                                    cls.usagePercent > 70 ? "bg-amber-500" : "bg-emerald-500"
                                                            )}
                                                            style={{ width: `${cls.usagePercent}%` }}
                                                        />
                                                    </div>
                                                    <span className="text-xs font-bold text-slate-600">{cls.usagePercent}%</span>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <Badge variant="outline" className={cn("font-bold text-[10px]",
                                                    cls.usagePercent >= 100 ? "bg-rose-50 text-rose-600 border-rose-100" : "bg-emerald-50 text-emerald-600 border-emerald-100"
                                                )}>
                                                    {cls.usagePercent >= 100 ? 'LOTADO' : 'DISPONÍVEL'}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="px-8 py-4 text-right font-black text-primary">
                                                {cls.available}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </CardContent>
                    </Card>
                )

            default:
                return (
                    <Card className="border-none shadow-xl bg-white/40 overflow-hidden rounded-3xl">
                        <CardHeader className="bg-slate-50/50 p-6 border-b border-slate-100">
                            <CardTitle className="text-sm font-bold uppercase tracking-widest text-slate-500">Dados Brutos do Relatório</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8">
                            <pre className="p-6 bg-slate-900 text-slate-300 rounded-2xl overflow-auto text-xs font-mono leading-relaxed">
                                {JSON.stringify(report.data, null, 2)}
                            </pre>
                        </CardContent>
                    </Card>
                )
        }
    }

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Reconstruindo relatório...</p>
            </div>
        )
    }

    if (error || !report) {
        return (
            <div className="p-8 max-w-2xl mx-auto mt-10">
                <div className="bg-rose-50 border border-rose-100 p-8 rounded-3xl text-center space-y-4">
                    <AlertCircle className="w-16 h-16 text-rose-500 mx-auto" />
                    <h2 className="text-2xl font-bold text-rose-900">Falha Analítica</h2>
                    <p className="text-rose-700 font-medium">{error || 'Relatório inexistente'}</p>
                    <Link href="/reports">
                        <Button className="mt-4 rounded-xl font-bold">Voltar para o Histórico</Button>
                    </Link>
                </div>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Section */}
            <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm print:shadow-none">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="space-y-1">
                        <Link href="/reports" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2 font-bold group print:hidden">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Voltar para o histórico
                        </Link>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-xl text-primary">
                                <FileBarChart className="w-8 h-8" />
                            </div>
                            {report.type === 'studentsByClass' ? 'Alunos por Turma' :
                                report.type === 'classesCapacity' ? 'Capacidade de Turmas' : 'Relatório Analítico'}
                        </h1>
                        <p className="text-muted-foreground text-lg font-medium flex items-center gap-2">
                            <Shield className="w-4 h-4 text-primary" />
                            Relatório Nº {report.id.split('-')[0].toUpperCase()} • {new Date(report.createdAt).toLocaleDateString('pt-BR')}
                        </p>
                    </div>

                    <div className="flex items-center gap-3 print:hidden">
                        <Button
                            variant="outline"
                            className="h-12 px-6 rounded-xl font-bold border-slate-200 hover:bg-slate-50 transition-all flex items-center gap-2"
                            onClick={() => window.print()}
                        >
                            <Printer className="w-4 h-4" /> Exportar PDF / Imprimir
                        </Button>
                        <Button className="h-12 px-8 rounded-xl font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all flex items-center gap-2">
                            <Share2 className="w-4 h-4" /> Compartilhar
                        </Button>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                {/* Main Data Section */}
                <div className="lg:col-span-3 space-y-8">
                    {renderReportData()}
                </div>

                {/* Meta Data Section */}
                <div className="space-y-8 print:hidden">
                    <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden rounded-3xl relative">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl" />
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-xl font-bold">Auditoria</CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-6">
                            <div className="space-y-4">
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Responsável</p>
                                    <p className="font-bold text-slate-200">{report.createdBy.name}</p>
                                    <p className="text-xs text-primary font-bold">{report.createdBy.role}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Ano Base</p>
                                    <p className="font-bold text-slate-200">{report.year || 'Todos os anos'}</p>
                                </div>
                                <div className="space-y-1">
                                    <p className="text-[10px] uppercase font-bold text-slate-500 tracking-widest">Total de Registros</p>
                                    <p className="text-3xl font-black text-white">{report.data?.length || 0}</p>
                                </div>
                            </div>
                            <div className="pt-4 border-t border-white/10">
                                <div className="flex items-center gap-2 text-primary">
                                    <Shield className="w-4 h-4" />
                                    <p className="text-[10px] font-bold uppercase tracking-wider">Certificado IPU Cloud</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md rounded-3xl">
                        <CardHeader className="p-8 pb-4">
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <Info className="w-5 h-5 text-primary" />
                                Resumo
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 space-y-4">
                            <p className="text-sm text-muted-foreground font-medium leading-relaxed">
                                Este relatório foi gerado automaticamente baseando-se nos dados acadêmicos e administrativos vigentes no momento da extração.
                            </p>
                            <Badge variant="secondary" className="w-full justify-center py-2 bg-slate-100 text-slate-600 font-bold border-slate-200">
                                <Shield className="w-3 h-3 mr-2 text-primary" /> Dados Verificados
                            </Badge>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
