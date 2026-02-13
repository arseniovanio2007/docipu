'use client'

import { useState, useCallback, useEffect } from 'react'
import Link from 'next/link'
import {
    Plus,
    Search,
    MapPin,
    Users,
    DoorOpen,
    FlaskConical,
    MoreVertical,
    Edit,
    Trash2,
    Filter,
    CheckCircle2,
    XCircle,
    Building
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DashboardHeader } from '../dashboard/components/dashboard-header'

type Room = {
    id: string
    name: string
    type: 'NORMAL' | 'LABORATORY'
    capacity: number
    description?: string
    block?: string
    floor?: string
    active: boolean
}

export default function RoomsPage() {
    const [rooms, setRooms] = useState<Room[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [searchTerm, setSearchTerm] = useState('')
    const [filterType, setFilterType] = useState<'ALL' | 'NORMAL' | 'LABORATORY'>('ALL')

    const fetchRooms = useCallback(async () => {
        setLoading(true)
        setError(null)
        try {
            const res = await fetch('/api/rooms')
            if (!res.ok) throw new Error('Erro ao carregar salas')
            const data = await res.json()
            setRooms(data)
        } catch (err) {
            console.error(err)
            setError('Não foi possível carregar a lista de salas.')
        } finally {
            setLoading(false)
        }
    }, [])

    useEffect(() => {
        fetchRooms()
    }, [fetchRooms])

    const handleDelete = async (id: string) => {
        if (!confirm('Deseja realmente desativar esta sala?')) return
        try {
            const res = await fetch(`/api/rooms/${id}`, { method: 'DELETE' })
            if (res.ok) {
                setRooms(rooms.map(r => r.id === id ? { ...r, active: false } : r))
            } else {
                alert('Erro ao desativar sala')
            }
        } catch (err) {
            alert('Erro inesperado')
        }
    }

    const filteredRooms = rooms.filter(room => {
        const matchesSearch = room.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            room.block?.toLowerCase().includes(searchTerm.toLowerCase())
        const matchesType = filterType === 'ALL' || room.type === filterType
        return matchesSearch && matchesType
    })

    if (loading && rooms.length === 0) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
        )
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700">
            <DashboardHeader
                title="Salas Físicas"
                subtitle="Gerencie os espaços físicos, laboratórios e capacidades da instituição."
                icon={DoorOpen}
            />

            <div className="flex flex-col lg:flex-row justify-between gap-4">
                <div className="relative flex-1 group">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                    <Input
                        placeholder="Procurar por nome da sala ou bloco..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 h-12 bg-white/50 border-none rounded-2xl focus-visible:ring-2 focus-visible:ring-primary/20 shadow-sm"
                    />
                </div>

                <div className="flex gap-2">
                    <select
                        value={filterType}
                        onChange={(e) => setFilterType(e.target.value as any)}
                        className="h-12 border-none bg-white/50 rounded-2xl px-4 text-sm font-medium focus:ring-2 focus:ring-primary/20 outline-none min-w-[160px] shadow-sm appearance-none cursor-pointer"
                    >
                        <option value="ALL">Todos os Tipos</option>
                        <option value="NORMAL">Salas Normais</option>
                        <option value="LABORATORY">Laboratórios</option>
                    </select>

                    <Link href="/rooms/create">
                        <Button className="h-12 rounded-2xl px-6 shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95 gap-2">
                            <Plus className="w-5 h-5" />
                            Nova Sala
                        </Button>
                    </Link>
                </div>
            </div>

            {filteredRooms.length === 0 ? (
                <div className="py-20 text-center space-y-4 bg-muted/20 rounded-3xl border border-dashed">
                    <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                        <Building className="h-10 w-10 text-muted-foreground" />
                    </div>
                    <p className="text-muted-foreground font-medium">Nenhuma sala encontrada para os filtros aplicados.</p>
                    <Button variant="ghost" onClick={() => { setSearchTerm(''); setFilterType('ALL'); }}>Limpar filtros</Button>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredRooms.map((room) => (
                        <Card
                            key={room.id}
                            className={cn(
                                "group overflow-hidden border-none bg-white/60 dark:bg-slate-900/60 backdrop-blur-md hover:shadow-2xl transition-all duration-500 rounded-[2rem] border border-white/20",
                                !room.active && "opacity-60 grayscale-[0.5]"
                            )}
                        >
                            <div className="p-6 space-y-5">
                                <div className="flex justify-between items-start">
                                    <div className="flex items-center gap-4">
                                        <div className={cn(
                                            "p-3 rounded-2xl shadow-inner transition-transform group-hover:scale-110 duration-500",
                                            room.type === 'LABORATORY' ? "bg-purple-500/10 text-purple-600" : "bg-blue-500/10 text-blue-600"
                                        )}>
                                            {room.type === 'LABORATORY' ? <FlaskConical className="w-6 h-6" /> : <DoorOpen className="w-6 h-6" />}
                                        </div>
                                        <div>
                                            <h3 className="font-black text-xl text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                                                {room.name}
                                            </h3>
                                            <div className="flex items-center gap-2 mt-0.5">
                                                <Badge variant="outline" className={cn(
                                                    "text-[9px] font-bold uppercase tracking-widest px-2 py-0 border-none bg-slate-100 text-slate-500",
                                                    room.active ? "text-slate-500" : "bg-red-50 text-red-500"
                                                )}>
                                                    {room.active ? 'Ativa' : 'Inativa'}
                                                </Badge>
                                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                                                    {room.type === 'LABORATORY' ? 'Laboratório' : 'Sala de Aula'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon" className="rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="rounded-2xl p-2 min-w-[140px] shadow-2xl border-white/20">
                                            <Link href={`/rooms/${room.id}/edit`}>
                                                <DropdownMenuItem className="rounded-xl gap-2 cursor-pointer font-bold text-xs uppercase tracking-wider text-slate-600">
                                                    <Edit className="w-4 h-4" /> Editar
                                                </DropdownMenuItem>
                                            </Link>
                                            <DropdownMenuItem
                                                className="rounded-xl gap-2 text-destructive focus:text-destructive cursor-pointer font-bold text-xs uppercase tracking-wider"
                                                onClick={() => handleDelete(room.id)}
                                            >
                                                <Trash2 className="w-4 h-4" /> Desativar
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                                            <Users className="w-3.5 h-3.5" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Lotação</span>
                                        </div>
                                        <p className="text-sm font-black text-slate-700 dark:text-slate-200">{room.capacity} Lugares</p>
                                    </div>

                                    <div className="p-3 rounded-2xl bg-slate-50/50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700">
                                        <div className="flex items-center gap-2 text-slate-400 mb-1">
                                            <MapPin className="w-3.5 h-3.5" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Local</span>
                                        </div>
                                        <p className="text-sm font-black text-slate-700 dark:text-slate-200 truncate">
                                            {room.block ? `Bloco ${room.block}` : 'Não def.'}
                                            {room.floor && ` • ${room.floor}º`}
                                        </p>
                                    </div>
                                </div>

                                {room.description && (
                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 italic font-medium leading-relaxed">
                                        "{room.description}"
                                    </p>
                                )}
                            </div>

                            <div className={cn(
                                "h-1.5 w-full",
                                room.type === 'LABORATORY' ? "bg-purple-500" : "bg-blue-500"
                            )} />
                        </Card>
                    ))}
                </div>
            )}
        </div>
    )
}
