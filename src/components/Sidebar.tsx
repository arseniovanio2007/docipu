'use client'

import Link from 'next/link'
import { useAuth } from '@/context/AuthContext'
import { LayoutDashboard, FileText, MessageCircle, Users, GraduationCap, BookOpen, FileBarChart, User, ShieldCheck, DoorOpen, School } from 'lucide-react'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { NotificationBell } from './NotificationBell'

export function Sidebar() {
    const { user, isAuthenticated } = useAuth()
    const pathname = usePathname()

    if (!isAuthenticated) return null

    const getDashboardPath = () => {
        switch (user?.role) {
            case 'ADMIN': return '/dashboard/admin'
            case 'DIRECTOR': return '/dashboard/director'
            case 'PEDAGOGIC_SECRETARY': return '/dashboard/pedagogic-secretary'
            case 'GENERAL_SECRETARY': return '/dashboard/general-secretary'
            default: return '/student'
        }
    }

    const links = [
        { href: getDashboardPath(), label: 'Dashboard', icon: LayoutDashboard },
        { href: '/documents', label: 'Documentos', icon: FileText },
        { href: '/reports', label: 'Relatórios', icon: FileBarChart },
        { href: '/chat', label: 'Chat', icon: MessageCircle },
        ...(user?.role === 'ADMIN' ? [
            { href: '/users', label: 'Usuários', icon: Users },
            { href: '/student', label: 'Alunos', icon: GraduationCap },
        ] : []),
        ...(user?.role === 'DIRECTOR' || user?.role === 'PEDAGOGIC_SECRETARY' || user?.role === 'GENERAL_SECRETARY' ? [
            { href: '/student', label: 'Alunos', icon: GraduationCap },
            { href: '/classes', label: 'Turmas', icon: School },
            { href: '/rooms', label: 'Salas', icon: DoorOpen },
            { href: '/grades', label: 'Pautas', icon: BookOpen },
        ] : []),
        ...(user?.role === 'ADMIN' ? [
            { href: '/classes', label: 'Turmas', icon: School },
            { href: '/rooms', label: 'Salas', icon: DoorOpen },
            { href: '/grades', label: 'Pautas', icon: BookOpen },
        ] : []),
        { href: '/profile', label: 'Meu Perfil', icon: User }
    ]

    // Deduplicate links if any
    const uniqueLinks = links.filter((link, index, self) =>
        index === self.findIndex((t) => t.href === link.href)
    )

    return (
        <div className="hidden border-r border-slate-200/60 bg-white md:block w-72 min-h-screen sticky top-0 h-screen transition-all duration-300">
            <div className="flex h-20 items-center border-b border-slate-100 px-8">
                <Link href="/" className="flex items-center gap-3 group">
                    <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg shadow-slate-200 group-hover:scale-105 transition-transform duration-300">
                        <ShieldCheck className="w-6 h-6" />
                    </div>
                    <div className="flex flex-col">
                        <span className="font-black text-xl tracking-tighter text-slate-900 leading-tight">DocIpu</span>
                        <span className="text-[10px] uppercase font-black text-slate-400 tracking-[0.2em] -mt-1">Gestão Digital</span>
                    </div>
                </Link>
            </div>

            <div className="flex flex-col h-[calc(100vh-80px)] justify-between">
                <div className="flex-1 py-8 px-4 overflow-y-auto custom-scrollbar">
                    <div className="space-y-1">
                        <p className="px-4 mb-4 text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">Navegação Principal</p>
                        <nav className="space-y-1">
                            {uniqueLinks.map((link) => {
                                const Icon = link.icon
                                const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
                                return (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        className={cn(
                                            "flex items-center gap-3.5 rounded-2xl px-4 py-3 text-sm font-bold transition-all duration-300 group",
                                            isActive
                                                ? "bg-slate-900 text-white shadow-xl shadow-slate-200 translate-x-1"
                                                : "text-slate-500 hover:text-slate-900 hover:bg-slate-50 hover:translate-x-1"
                                        )}
                                    >
                                        <div className={cn(
                                            "transition-colors duration-300",
                                            isActive ? "text-white" : "text-slate-400 group-hover:text-slate-900"
                                        )}>
                                            <Icon className="h-5 w-5" />
                                        </div>
                                        {link.label}
                                    </Link>
                                )
                            })}
                        </nav>
                    </div>
                </div>

                {/* Institutional Footer */}
                <div className="p-6 border-t border-slate-100 bg-slate-50/50">
                    <div className="p-4 rounded-2xl bg-white border border-slate-100 shadow-sm">
                        <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">
                            Instituto Politécnico do Uíge
                        </p>
                        <div className="mt-3 flex items-center justify-between">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Sistema Ativo</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
