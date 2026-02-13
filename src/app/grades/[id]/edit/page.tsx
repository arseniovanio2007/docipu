'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, ArrowLeft, BookOpen, UploadCloud, FileText, CheckCircle2, AlertCircle, Info, Hash, GraduationCap, Calendar, Clock, Edit3, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

type ClassRoom = {
    id: string
    name: string
    course?: { name: string }
}

export default function EditGradePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params)
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [initialLoading, setInitialLoading] = useState(true)
    const [classes, setClasses] = useState<ClassRoom[]>([])
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    // Form State
    const [subject, setSubject] = useState('')
    const [classId, setClassId] = useState('')
    const [period, setPeriod] = useState('')
    const [year, setYear] = useState('')
    const [status, setStatus] = useState('PENDING')
    const [observations, setObservations] = useState('')
    const [currentFileUrl, setCurrentFileUrl] = useState<string | null>(null)
    const [file, setFile] = useState<File | null>(null)

    useEffect(() => {
        const loadData = async () => {
            try {
                const token = localStorage.getItem('accessToken')
                // Load Classes
                const classesRes = await fetch('/api/classRooms', {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (classesRes.ok) {
                    const data = await classesRes.json()
                    if (Array.isArray(data)) setClasses(data)
                }

                // Load Grade
                const gradeRes = await fetch(`/api/grade/${id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                })
                if (gradeRes.ok) {
                    const grade = await gradeRes.json()
                    setSubject(grade.subject)
                    setClassId(grade.classId)
                    setPeriod(grade.period)
                    setYear(grade.year.toString())
                    setStatus(grade.status)
                    setObservations(grade.observations || '')
                    setCurrentFileUrl(grade.fileUrl)
                } else {
                    setError('Pauta não encontrada no sistema.')
                    setTimeout(() => router.push('/grades'), 2000)
                }
            } catch (error) {
                console.error(error)
                setError('Erro ao carregar os dados da pauta.')
            } finally {
                setInitialLoading(false)
            }
        }
        loadData()
    }, [id, router])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess(false)

        try {
            const formData = new FormData()
            formData.append('subject', subject)
            formData.append('period', period)
            formData.append('year', year)
            formData.append('status', status)
            formData.append('observations', observations)
            if (file) formData.append('file', file)

            const token = localStorage.getItem('accessToken')
            const res = await fetch(`/api/grade/${id}`, {
                method: 'PATCH',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: formData,
            })

            if (res.ok) {
                setSuccess(true)
                setTimeout(() => router.push('/grades'), 1500)
            } else {
                const err = await res.json()
                setError(err.error || 'Erro ao atualizar pauta')
            }
        } catch (error) {
            console.error(error)
            setError('Falha inesperada ao salvar alterações.')
        } finally {
            setLoading(false)
        }
    }

    if (initialLoading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-12 h-12 text-primary animate-spin" />
                <p className="text-muted-foreground font-medium animate-pulse">Recuperando registros oficiais...</p>
            </div>
        )
    }

    return (
        <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header */}
            <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm sm:flex sm:items-center sm:justify-between gap-6">
                <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

                <div className="space-y-1 relative">
                    <Link href="/grades" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2 font-bold group">
                        <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                        Repositório de Pautas
                    </Link>
                    <h1 className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                        <div className="p-2 bg-primary/10 rounded-xl">
                            <Edit3 className="w-8 h-8 text-primary" />
                        </div>
                        {subject || 'Editar Pauta'}
                    </h1>
                    <p className="text-muted-foreground text-lg font-medium">
                        Atualize as informações do registro acadêmico.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main Form */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-2xl bg-white/40 backdrop-blur-md rounded-3xl overflow-hidden">
                        <CardHeader className="bg-slate-50/50 border-b border-slate-100 p-8">
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <Info className="w-5 h-5 text-primary" />
                                Dados Cadastrados
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Disciplina Principal</Label>
                                    <div className="relative">
                                        <Input
                                            value={subject}
                                            onChange={e => setSubject(e.target.value)}
                                            required
                                            placeholder="Ex: Matemática"
                                            className="h-12 rounded-xl border-slate-200 bg-white"
                                        />
                                        <BookOpen className="absolute right-4 top-4 w-4 h-4 text-slate-400" />
                                    </div>
                                </div>

                                <div className="space-y-2 opacity-80 cursor-not-allowed">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1 flex items-center gap-2">
                                        Turma <span className="text-[9px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-600">IMUTÁVEL</span>
                                    </Label>
                                    <Select value={classId} disabled>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-slate-50/50">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {classes.map(c => (
                                                <SelectItem key={c.id} value={c.id}>
                                                    {c.name} - {c.course?.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Ano Letivo</Label>
                                    <div className="relative">
                                        <Input
                                            type="number"
                                            value={year}
                                            onChange={e => setYear(e.target.value)}
                                            required
                                            className="h-12 rounded-xl border-slate-200 bg-white"
                                        />
                                        <Calendar className="absolute right-4 top-4 w-4 h-4 text-slate-400" />
                                    </div>
                                </div>

                                <div className="space-y-2 md:col-span-1">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Período / Trimestre</Label>
                                    <Select value={period} onValueChange={setPeriod} required>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-white">
                                            <SelectValue placeholder="Selecione..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                            <SelectItem value="1º Trimestre">1º Trimestre</SelectItem>
                                            <SelectItem value="2º Trimestre">2º Trimestre</SelectItem>
                                            <SelectItem value="3º Trimestre">3º Trimestre</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Status do Registro</Label>
                                    <Select value={status} onValueChange={setStatus} required>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-white">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                            <SelectItem value="PENDING">Rascunho (Pendente)</SelectItem>
                                            <SelectItem value="SIGNED">Publicado (Assinado)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label className="text-[10px] font-bold uppercase tracking-widest text-slate-500 ml-1">Observações do Verso</Label>
                                <Textarea
                                    value={observations}
                                    onChange={(e) => setObservations(e.target.value)}
                                    placeholder="Ex: Informática - Notas de exame final..."
                                    className="min-h-[120px] rounded-2xl border-slate-200 bg-white p-4"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* File Sidebar */}
                <div className="space-y-8">
                    <Card className="border-none shadow-2xl bg-white/40 backdrop-blur-md rounded-3xl overflow-hidden sticky top-8">
                        <CardHeader className="bg-slate-900 text-white p-8">
                            <CardTitle className="text-xl font-bold flex items-center gap-2">
                                <UploadCloud className="w-5 h-5 text-primary" />
                                Gerenciar Documento
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-8 space-y-6">
                            {currentFileUrl && !file && (
                                <div className="p-4 bg-primary/5 border border-primary/20 rounded-2xl flex items-center justify-between group">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                            <FileText className="w-5 h-5" />
                                        </div>
                                        <div className="space-y-0.5">
                                            <p className="text-[10px] font-bold text-slate-500 uppercase">Arquivo Atual</p>
                                            <a href={currentFileUrl} target="_blank" rel="noopener noreferrer" className="text-xs font-bold text-primary hover:underline">Download / Ver</a>
                                        </div>
                                    </div>
                                    <Button variant="ghost" size="icon" onClick={() => { }} className="text-slate-400 hover:text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </div>
                            )}

                            <div
                                className={cn(
                                    "border-2 border-dashed rounded-3xl p-8 transition-all flex flex-col items-center justify-center text-center gap-4 cursor-pointer group",
                                    file ? "border-emerald-200 bg-emerald-50/30" : "border-slate-200 hover:border-primary/40 hover:bg-slate-50/50"
                                )}
                                onClick={() => document.getElementById('file-upload')?.click()}
                            >
                                <input
                                    id="file-upload"
                                    type="file"
                                    onChange={(e) => setFile(e.target.files?.[0] || null)}
                                    className="hidden"
                                />
                                <div className={cn(
                                    "p-4 rounded-2xl transition-transform group-hover:scale-110",
                                    file ? "bg-emerald-100 text-emerald-600" : "bg-slate-100 text-slate-400 group-hover:text-primary group-hover:bg-primary/10"
                                )}>
                                    <UploadCloud className="w-8 h-8" />
                                </div>
                                <div className="space-y-1">
                                    <p className="font-bold text-slate-700 leading-tight">
                                        {file ? file.name : "Substituir Arquivo"}
                                    </p>
                                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">
                                        {file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : "PDF / EXCEL SUPORTADOS"}
                                    </p>
                                </div>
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
                                        <p className="text-[10px] font-bold">Alterações salvas com sucesso!</p>
                                    </div>
                                )}

                                <Button
                                    onClick={handleSubmit}
                                    disabled={loading || success}
                                    className="w-full h-14 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 transition-all hover:scale-[1.02] flex items-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Salvando...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-5 h-5" />
                                            Gravar Alterações
                                        </>
                                    )}
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div >
    )
}
