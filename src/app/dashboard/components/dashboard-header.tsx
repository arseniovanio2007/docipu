'use client'

import { cn } from "@/lib/utils"
import { LucideIcon } from "lucide-react"
import { translateRole } from "@/lib/util"

interface DashboardHeaderProps {
    title: string
    subtitle?: string
    icon: LucideIcon
    role?: string
}

export function DashboardHeader({ title, subtitle, icon: Icon, role }: DashboardHeaderProps) {
    const getTimeGreeting = () => {
        const hour = new Date().getHours()
        if (hour < 12) return "Bom dia"
        if (hour < 18) return "Boa tarde"
        return "Boa noite"
    }

    return (
        <div className="relative overflow-hidden bg-white/60 backdrop-blur-lg rounded-3xl p-8 border border-white/40 shadow-sm mb-8">
            {/* Dynamic Background Elements */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 left-1/4 w-32 h-32 bg-blue-500/5 rounded-full translate-y-1/2 blur-2xl pointer-events-none" />

            <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-center gap-6">
                    <div className="p-4 bg-primary/10 rounded-2xl text-primary shadow-inner">
                        <Icon className="w-10 h-10" />
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-primary/70 uppercase tracking-widest">{getTimeGreeting()}</span>
                            {role && (
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                                    {translateRole(role)}
                                </span>
                            )}
                        </div>
                        <h1 className="text-4xl font-black tracking-tight text-slate-900">
                            {title}
                        </h1>
                        {subtitle && (
                            <p className="text-muted-foreground text-lg max-w-xl font-medium">
                                {subtitle}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
