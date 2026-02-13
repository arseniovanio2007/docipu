'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { NotificationBell } from '@/components/NotificationBell'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { LogOut, Menu, LayoutDashboard, FileText, MessageCircle, Users, GraduationCap, BookOpen, User, ShieldCheck } from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePathname } from 'next/navigation'
import { translateRole } from '@/lib/util'

export function Header() {
    const { user, logout, isAuthenticated } = useAuth()
    const router = useRouter()
    const pathname = usePathname()

    if (!isAuthenticated) return null

    const handleLogout = () => {
        logout()
    }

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
        { href: '/chat', label: 'Chat', icon: MessageCircle },
        ...(user?.role === 'ADMIN' ? [
            { href: '/users', label: 'Usuários', icon: Users },
            { href: '/student', label: 'Alunos', icon: GraduationCap },
        ] : []),
        ...(user?.role === 'DIRECTOR' || user?.role === 'PEDAGOGIC_SECRETARY' || user?.role === 'GENERAL_SECRETARY' ? [
            { href: '/student', label: 'Alunos', icon: GraduationCap },
            { href: '/grades', label: 'Pautas', icon: BookOpen },
        ] : []),
        ...(user?.role === 'ADMIN' ? [
            { href: '/grades', label: 'Pautas', icon: BookOpen },
        ] : [])
    ]

    // Deduplicate links if any
    const uniqueLinks = links.filter((link, index, self) =>
        index === self.findIndex((t) => t.href === link.href)
    )

    return (
        <header className="h-20 border-b border-slate-200/60 bg-white/80 backdrop-blur-xl sticky top-0 z-30 transition-all duration-300">
            <div className="h-full container flex items-center justify-between px-6 md:px-10 max-w-[1600px] mx-auto">

                {/* Mobile Nav & Branding */}
                <div className="flex items-center gap-4">
                    <Sheet>
                        <SheetTrigger asChild>
                            <Button
                                variant="ghost"
                                size="icon"
                                className="shrink-0 md:hidden rounded-xl hover:bg-slate-100 transition-colors"
                            >
                                <Menu className="h-6 w-6 text-slate-600" />
                                <span className="sr-only">Abrir Menu</span>
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="p-0 border-r-0 w-72">
                            <div className="flex flex-col h-full bg-white">
                                <div className="flex h-20 items-center border-b border-slate-100 px-8">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-slate-900 rounded-xl flex items-center justify-center text-white shadow-lg">
                                            <ShieldCheck className="w-6 h-6" />
                                        </div>
                                        <span className="font-black text-xl tracking-tighter text-slate-900">DocIpu</span>
                                    </div>
                                </div>
                                <nav className="flex-1 py-8 px-4 overflow-y-auto">
                                    <div className="space-y-1">
                                        {uniqueLinks.map((link) => {
                                            const Icon = link.icon
                                            const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
                                            return (
                                                <Link
                                                    key={link.href}
                                                    href={link.href}
                                                    className={cn(
                                                        "flex items-center gap-4 rounded-2xl px-4 py-3 text-sm font-bold transition-all duration-300",
                                                        isActive
                                                            ? "bg-slate-900 text-white shadow-xl shadow-slate-200"
                                                            : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                                                    )}
                                                >
                                                    <Icon className="h-5 w-5" />
                                                    {link.label}
                                                </Link>
                                            )
                                        })}
                                    </div>
                                </nav>
                            </div>
                        </SheetContent>
                    </Sheet>

                    {/* Desktop Identifier (breadcrumb-like or just page context) */}

                    {/* Mobile Logo Only */}
                    <div className="flex md:hidden items-center gap-2">
                        <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white shadow-md">
                            <ShieldCheck className="w-5 h-5" />
                        </div>
                        <span className="font-extrabold text-lg tracking-tighter text-slate-900">DocIpu</span>
                    </div>
                </div>

                {/* Action Area */}
                <div className="flex items-center gap-3 md:gap-6">
                    <NotificationBell />

                    <div className="h-8 w-px bg-slate-200/60 hidden md:block" />

                    {/* Profile Quick Link */}
                    <div className="flex items-center gap-4">
                        <Link
                            href="/profile"
                            className="flex items-center gap-3 p-1.5 pr-4 rounded-2xl md:hover:bg-slate-50 transition-all duration-300 group"
                        >
                            <div className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 group-hover:border-slate-900 group-hover:bg-white transition-all duration-300 overflow-hidden shadow-sm">
                                {user?.avatar ? (
                                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                                ) : (
                                    <User className="w-5 h-5" />
                                )}
                            </div>
                            <div className="hidden md:flex flex-col text-left">
                                <span className="text-sm font-black text-slate-900 leading-tight group-hover:text-primary transition-colors">{user?.name}</span>
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{translateRole(user?.role)}</span>
                            </div>
                        </Link>

                        <Button
                            variant="ghost"
                            size="icon"
                            onClick={handleLogout}
                            className="w-10 h-10 rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition-all duration-300"
                            title="Sair do Sistema"
                        >
                            <LogOut className="h-5 w-5" />
                        </Button>
                    </div>
                </div>

            </div>
        </header>
    )
}
