'use client'

import { Card, CardContent } from "@/components/ui/card"
import { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface StatsCardProps {
    title: string
    value: string | number
    description?: string
    icon: LucideIcon
    color?: "primary" | "blue" | "green" | "amber" | "rose" | "indigo"
    trend?: {
        value: number
        isPositive: boolean
    }
}

const colorMap = {
    primary: "bg-primary/10 text-primary border-primary/20",
    blue: "bg-blue-500/10 text-blue-600 border-blue-500/20",
    green: "bg-emerald-500/10 text-emerald-600 border-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    rose: "bg-rose-500/10 text-rose-600 border-rose-500/20",
    indigo: "bg-indigo-500/10 text-indigo-600 border-indigo-500/20",
}

const iconBgMap = {
    primary: "bg-primary text-white",
    blue: "bg-blue-600 text-white",
    green: "bg-emerald-600 text-white",
    amber: "bg-amber-600 text-white",
    rose: "bg-rose-600 text-white",
    indigo: "bg-indigo-600 text-white",
}

export function StatsCard({ title, value, description, icon: Icon, color = "primary", trend }: StatsCardProps) {
    return (
        <Card className="group relative overflow-hidden border-none shadow-lg bg-white/40 backdrop-blur-md transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
            <div className={cn("absolute top-0 left-0 w-1 h-full opacity-50 group-hover:opacity-100 transition-opacity",
                color === "primary" ? "bg-primary" :
                    color === "blue" ? "bg-blue-600" :
                        color === "green" ? "bg-emerald-600" :
                            color === "amber" ? "bg-amber-600" :
                                color === "rose" ? "bg-rose-600" : "bg-indigo-600"
            )} />

            <CardContent className="p-6">
                <div className="flex items-center justify-between">
                    <div className="space-y-1">
                        <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{title}</p>
                        <div className="flex items-baseline gap-2">
                            <h3 className="text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
                            {trend && (
                                <span className={cn("text-xs font-semibold px-2 py-0.5 rounded-full",
                                    trend.isPositive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700")}>
                                    {trend.isPositive ? "+" : "-"}{trend.value}%
                                </span>
                            )}
                        </div>
                    </div>
                    <div className={cn("p-3 rounded-2xl shadow-inner", colorMap[color])}>
                        <Icon className="w-6 h-6" />
                    </div>
                </div>
                {description && (
                    <p className="mt-4 text-xs text-muted-foreground font-medium">
                        {description}
                    </p>
                )}
            </CardContent>
        </Card>
    )
}
