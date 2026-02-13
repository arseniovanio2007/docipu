'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Plus, Search, FileText, Calendar, User as UserIcon, Download, Eye, Filter, Loader2, ArrowLeft, ArrowRight, FileCheck, Files, Trash2 } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import Link from 'next/link'
import { Document, User } from '@/generated/prisma/client'
import { DocumentStatus, DocumentCategory } from '@/generated/prisma/enums'
import { cn } from '@/lib/utils'

// Extended type for Document with relations
interface DocumentWithRelations extends Document {
    sender: User
    student?: { fullName: string }
}

export default function DocumentsPage() {
    const [documents, setDocuments] = useState<DocumentWithRelations[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('ALL')

    const categoryList = [
        { value: 'ALL', label: 'Todos' },
        { value: DocumentCategory.HISTORICO_ESCOLAR, label: 'Histórico' },
        { value: DocumentCategory.DECLARACAO_MATRICULA, label: 'Matrícula' },
        { value: DocumentCategory.ATESTADO_MEDICO, label: 'Médico' },
        { value: DocumentCategory.CERTIFICADO_CONCLUSAO, label: 'Certificado' },
        { value: DocumentCategory.BOLETIM, label: 'Boletim' },
        { value: DocumentCategory.TRANSFERENCIA, label: 'Transferência' },
        { value: DocumentCategory.ADMINISTRATIVO, label: 'Adm' },
        { value: DocumentCategory.FINANCEIRO, label: 'Financeiro' },
        { value: DocumentCategory.OUTROS, label: 'Outros' },
    ]

    useEffect(() => {
        fetchDocuments()
    }, [])

    async function fetchDocuments() {
        setLoading(true)
        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch('/api/documents', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })
            if (!res.ok) throw new Error('Erro ao carregar documentos')
            const data = await res.json()
            setDocuments(data)
        } catch (err) {
            setError('Falha ao carregar documentos.')
            console.error(err)
        } finally {
            setLoading(false)
        }
    }

    async function handleDelete(id: string, title: string) {
        if (!confirm(`Tem certeza que deseja deletar o documento "${title}"? Esta ação não pode ser desfeita.`)) {
            return
        }

        try {
            const token = localStorage.getItem('accessToken')
            const res = await fetch(`/api/documents/${id}`, {
                method: 'DELETE',
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            if (!res.ok) {
                const data = await res.json()
                throw new Error(data.error || 'Erro ao deletar documento')
            }

            // Remove from local state
            setDocuments(prev => prev.filter(doc => doc.id !== id))
            alert('Documento deletado com sucesso!')
        } catch (err) {
            console.error(err)
            alert(err instanceof Error ? err.message : 'Falha ao deletar documento.')
        }
    }

    const filteredDocs = documents.filter(doc => {
        const matchesSearch = doc.title.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesCategory = selectedCategory === 'ALL' || doc.category === selectedCategory
        return matchesSearch && matchesCategory
    })

    const getCategoryBadge = (category: string) => {
        const colors: Record<string, string> = {
            'HISTORICO_ESCOLAR': 'bg-blue-100 text-blue-700 border-blue-200',
            'DECLARACAO_MATRICULA': 'bg-emerald-100 text-emerald-700 border-emerald-200',
            'ATESTADO_MEDICO': 'bg-amber-100 text-amber-700 border-amber-200',
            'CERTIFICADO_CONCLUSAO': 'bg-purple-100 text-purple-700 border-purple-200',
            'BOLETIM': 'bg-indigo-100 text-indigo-700 border-indigo-200',
            'TRANSFERENCIA': 'bg-rose-100 text-rose-700 border-rose-200',
            'ADMINISTRATIVO': 'bg-slate-100 text-slate-700 border-slate-200',
            'FINANCEIRO': 'bg-teal-100 text-teal-700 border-teal-200',
            'OUTROS': 'bg-slate-100 text-slate-700 border-slate-200',
        }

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
            <Badge variant="outline" className={cn("font-semibold uppercase text-[10px] tracking-wider", colors[category] || colors['OUTROS'])}>
                {labels[category] || category.replace(/_/g, ' ')}
            </Badge>
        )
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
                            <Files className="w-10 h-10" />
                        </div>
                        <div className="space-y-1">
                            <h1 className="text-4xl font-black tracking-tight text-slate-900">
                                Repositório de Documentos
                            </h1>
                            <p className="text-muted-foreground text-lg max-w-xl font-medium">
                                Gestão centralizada de declarações, históricos e processos acadêmicos.
                            </p>
                        </div>
                    </div>

                    <Link href="/documents/create">
                        <Button className="h-14 px-8 rounded-2xl text-lg font-bold shadow-lg shadow-primary/20 hover:shadow-xl transition-all group">
                            <Plus className="mr-2 h-6 w-6 group-hover:rotate-90 transition-transform duration-300" />
                            Arquivar Documento
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Filter & List Section */}
            <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden rounded-3xl">
                <CardHeader className="border-b border-slate-100/50 p-6 md:p-8 bg-white/30 backdrop-blur-sm">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                        <div className="space-y-2">
                            <div className="flex items-center gap-4">
                                <div className="p-3 bg-primary/10 rounded-2xl text-primary shadow-inner">
                                    <Search className="w-6 h-6" />
                                </div>
                                <div>
                                    <CardTitle className="text-2xl font-black text-slate-900 tracking-tight">
                                        Explorar Repositório
                                    </CardTitle>
                                    <CardDescription className="text-slate-500 font-bold text-sm uppercase tracking-wider">
                                        Filtros e Busca Inteligente
                                    </CardDescription>
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-4 w-full lg:w-auto">
                            {/* Category Dropdown */}
                            <div className="w-full sm:w-64 group">
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block tracking-widest">Filtrar por Categoria</label>
                                <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                                    <SelectTrigger className="h-14 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-primary/20 focus:border-primary transition-all text-base font-bold text-slate-700">
                                        <div className="flex items-center gap-2">
                                            <Filter className="w-4 h-4 text-primary/60" />
                                            <SelectValue placeholder="Todas Categorias" />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent className="rounded-2xl border-slate-100 shadow-2xl p-2">
                                        {categoryList.map((cat) => (
                                            <SelectItem key={cat.value} value={cat.value} className="rounded-xl py-3 font-bold text-slate-600 focus:bg-primary/5 focus:text-primary transition-colors">
                                                {cat.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Search Input */}
                            <div className="w-full sm:w-80 lg:w-80 group">
                                <label className="text-[10px] font-black uppercase text-slate-400 mb-1.5 ml-1 block tracking-widest">Buscar por Título</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                        <Search className="h-5 w-5 text-slate-400 group-focus-within:text-primary transition-colors" />
                                    </div>
                                    <Input
                                        placeholder="Ex: Histórico Acadêmico..."
                                        className="pl-12 h-14 rounded-2xl border-slate-200 bg-white shadow-sm focus:ring-primary/20 focus:border-primary transition-all text-base font-bold text-slate-700"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-20 gap-4">
                            <Loader2 className="w-12 h-12 text-primary animate-spin" />
                            <p className="text-muted-foreground animate-pulse font-medium text-lg">Carregando repositório...</p>
                        </div>
                    ) : error ? (
                        <div className="p-12 text-center text-red-500 font-medium bg-red-50/50">
                            <p className="text-lg">{error}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow className="hover:bg-transparent border-slate-100">
                                        <TableHead className="w-[400px] h-14 text-slate-500 font-bold uppercase text-xs tracking-widest px-8">Documento</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest">Categoria</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest">Responsável</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest">Data de Emissão</TableHead>
                                        <TableHead className="h-14 text-slate-500 font-bold uppercase text-xs tracking-widest text-right px-8">Ações</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredDocs.map((doc) => (
                                        <TableRow key={doc.id} className="group hover:bg-white/60 transition-colors border-slate-100">
                                            <TableCell className="px-8 py-4">
                                                <div className="flex items-center gap-4">
                                                    <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-sm">
                                                        <FileText className="h-6 w-6" />
                                                    </div>
                                                    <div className="space-y-1">
                                                        <p className="font-bold text-slate-900 group-hover:text-primary transition-colors line-clamp-1">{doc.title}</p>
                                                        <p className="text-xs text-muted-foreground flex items-center gap-1 font-medium">
                                                            <FileCheck className="w-3 h-3" />
                                                            ID: {doc.id.split('-')[0].toUpperCase()}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-4">
                                                {getCategoryBadge(doc.category)}
                                            </TableCell>
                                            <TableCell className="py-4 font-medium text-slate-700">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                                                        <UserIcon className="w-4 h-4" />
                                                    </div>
                                                    {doc.sender.name}
                                                </div>
                                            </TableCell>
                                            <TableCell className="py-4 font-medium text-slate-700">
                                                <div className="flex items-center gap-2 text-muted-foreground">
                                                    <Calendar className="h-4 w-4" />
                                                    {new Date(doc.createdAt).toLocaleDateString('pt-BR')}
                                                </div>
                                            </TableCell>
                                            <TableCell className="px-8 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                                                    {doc.fileUrl && (
                                                        <Button variant="outline" size="sm" className="rounded-xl border-slate-200 hover:border-blue-500 hover:text-blue-600 font-bold" asChild>
                                                            <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer">
                                                                <Download className="h-4 w-4 mr-1.5" />
                                                                Baixar
                                                            </a>
                                                        </Button>
                                                    )}
                                                    <Link href={`/documents/${doc.id}`}>
                                                        <Button variant="secondary" size="sm" className="rounded-xl font-bold bg-slate-100 hover:bg-slate-200 text-slate-700">
                                                            <Eye className="h-4 w-4 mr-1.5" />
                                                            Detalhes
                                                        </Button>
                                                    </Link>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="rounded-xl border-slate-200 hover:border-red-500 hover:text-red-600 font-bold"
                                                        onClick={() => handleDelete(doc.id, doc.title)}
                                                    >
                                                        <Trash2 className="h-4 w-4 mr-1.5" />
                                                        Deletar
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {filteredDocs.length === 0 && (
                                        <TableRow>
                                            <TableCell colSpan={6} className="text-center py-20 bg-slate-50/20">
                                                <div className="flex flex-col items-center gap-4 text-muted-foreground">
                                                    <Search className="w-16 h-16 opacity-10" />
                                                    <p className="text-lg font-medium">Nenhum documento encontrado com os critérios de busca.</p>
                                                    <Button variant="ghost" className="text-primary font-bold hover:bg-primary/5" onClick={() => setSearchTerm('')}>
                                                        Limpar Pesquisa
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    )
}
