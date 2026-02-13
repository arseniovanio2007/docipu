'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft, FilePlus2, Upload, Info, AlertCircle, CheckCircle2, Loader2, Files } from 'lucide-react'
import Link from 'next/link'
import { DocumentCategory, Priority } from '@/generated/prisma/enums'
import { cn } from '@/lib/utils'

export default function CreateDocumentPage() {
    const router = useRouter()
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setLoading(true)
        setError('')
        setSuccess(false)

        const formData = new FormData(e.currentTarget)
        const token = localStorage.getItem('accessToken')

        try {
            const res = await fetch('/api/documents', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            })

            if (!res.ok) {
                const err = await res.json()
                throw new Error(err.error || 'Erro ao criar documento')
            }

            setSuccess(true)
            setTimeout(() => {
                router.push('/documents')
                router.refresh()
            }, 1500)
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
                        <Link href="/documents" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2 font-bold group">
                            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                            Voltar para o repositório
                        </Link>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900 flex items-center gap-3">
                            <FilePlus2 className="w-10 h-10 text-primary" />
                            Arquivar Documento
                        </h1>
                        <p className="text-muted-foreground text-lg font-medium">
                            Registre e armazene um novo arquivo no sistema institucional.
                        </p>
                    </div>
                </div>
            </div>

            <div className="max-w-4xl mx-auto w-full">
                <Card className="border-none shadow-2xl bg-white/40 backdrop-blur-md overflow-hidden rounded-3xl">
                    <CardHeader className="border-b border-slate-100/50 p-8">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                <Info className="w-5 h-5" />
                            </div>
                            <div>
                                <CardTitle className="text-xl font-bold text-slate-800">Dados do Arquivo</CardTitle>
                                <CardDescription>Preencha as informações detalhadas sobre o documento.</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-8">
                            {error && (
                                <div className="bg-rose-50 border border-rose-100 text-rose-600 p-4 rounded-2xl flex items-center gap-3 animate-in shake duration-300">
                                    <AlertCircle className="w-5 h-5 flex-shrink-0" />
                                    <p className="text-sm font-bold">{error}</p>
                                </div>
                            )}

                            {success && (
                                <div className="bg-emerald-50 border border-emerald-100 text-emerald-600 p-4 rounded-2xl flex items-center gap-3 animate-in zoom-in duration-300">
                                    <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
                                    <p className="text-sm font-bold">Documento arquivado com sucesso! Redirecionando...</p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 font-medium">
                                <div className="space-y-3">
                                    <Label htmlFor="title" className="text-slate-700 font-bold ml-1">Título do Documento</Label>
                                    <Input
                                        id="title"
                                        name="title"
                                        placeholder="Ex: Histórico Escolar - João Silva"
                                        className="h-12 rounded-xl border-slate-200 focus:ring-primary focus:border-primary bg-white/50"
                                        required
                                    />
                                </div>

                                <div className="space-y-3">
                                    <Label htmlFor="category" className="text-slate-700 font-bold ml-1">Categoria</Label>
                                    <Select name="category" required>
                                        <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-white/50">
                                            <SelectValue placeholder="Selecione uma categoria..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                            {Object.values(DocumentCategory).map((cat) => {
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
                                                return (
                                                    <SelectItem key={cat} value={cat} className="rounded-lg py-3">
                                                        {labels[cat] || cat.replace(/_/g, ' ')}
                                                    </SelectItem>
                                                )
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-3">
                                    <Label htmlFor="priority" className="text-slate-700 font-bold ml-1">Prioridade</Label>
                                    <Select name="priority" required defaultValue="NORMAL">
                                        <SelectTrigger className="h-12 rounded-xl border-slate-200 bg-white/50">
                                            <SelectValue placeholder="Defina a prioridade..." />
                                        </SelectTrigger>
                                        <SelectContent className="rounded-xl border-slate-100 shadow-xl">
                                            {Object.values(Priority).map((prio) => {
                                                const labels: Record<string, string> = {
                                                    'LOW': 'BAIXA',
                                                    'NORMAL': 'NORMAL',
                                                    'HIGH': 'ALTA',
                                                    'URGENT': 'URGENTE',
                                                }
                                                return (
                                                    <SelectItem key={prio} value={prio} className="rounded-lg py-3 font-bold">
                                                        {labels[prio] || prio}
                                                    </SelectItem>
                                                )
                                            })}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-3">
                                    <Label htmlFor="subject" className="text-slate-700 font-bold ml-1">Assunto / Referência</Label>
                                    <Input
                                        id="subject"
                                        name="subject"
                                        placeholder="Ex: Matrícula 2024"
                                        className="h-12 rounded-xl border-slate-200 focus:ring-primary focus:border-primary bg-white/50"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-3 font-medium">
                                <Label htmlFor="content" className="text-slate-700 font-bold ml-1">Observações Adicionais</Label>
                                <textarea
                                    id="content"
                                    name="content"
                                    className="w-full min-h-[120px] p-4 rounded-2xl border border-slate-200 bg-white/50 focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all outline-none resize-none"
                                    placeholder="Descreva detalhes importantes sobre este documento..."
                                />
                            </div>

                            <div className="space-y-3 font-medium">
                                <Label className="text-slate-700 font-bold ml-1">Upload do Arquivo</Label>
                                <div className="relative group">
                                    <input
                                        id="file"
                                        name="file"
                                        type="file"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                        required
                                    />
                                    <div className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 group-hover:border-primary group-hover:bg-primary/5 transition-all duration-300">
                                        <div className="p-4 bg-slate-100 rounded-full text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                                            <Upload className="w-8 h-8" />
                                        </div>
                                        <div className="text-center">
                                            <p className="font-bold text-slate-700">Clique para selecionar ou arraste o arquivo</p>
                                            <p className="text-sm text-muted-foreground mt-1 text-center max-w-xs">PDF, Imagens ou Planilhas (máx 10MB)</p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex items-center justify-end gap-4 pt-6 mt-8 border-t border-slate-100">
                                <Link href="/documents">
                                    <Button variant="ghost" type="button" className="h-12 px-6 rounded-xl font-bold hover:bg-slate-100">
                                        Cancelar
                                    </Button>
                                </Link>
                                <Button
                                    type="submit"
                                    disabled={loading || success}
                                    className="h-12 px-10 rounded-xl font-bold shadow-lg shadow-primary/20 transition-all hover:shadow-xl active:scale-95 flex items-center gap-2"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Processando...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle2 className="w-5 h-5" />
                                            Arquivar Documento
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
