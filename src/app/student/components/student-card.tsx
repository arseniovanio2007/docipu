'use client'

import { Student } from '@/types/student'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Edit2, Trash2, BookOpen, Hash, Calendar } from 'lucide-react'
import Link from 'next/link'
import { cn } from '@/lib/utils'

interface StudentCardProps {
    student: Student
    onDelete: (id: string) => void
}

export function StudentCard({ student, onDelete }: StudentCardProps) {
    const enrollment = student.enrollments && student.enrollments.length > 0 ? student.enrollments[0] : null
    const initials = student.fullName
        .split(' ')
        .filter(Boolean)
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)

    return (
        <Card className="group relative overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 bg-white/50 backdrop-blur-sm border-white/20">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />

            <CardHeader className="flex flex-row items-center gap-4 pb-2">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-bold text-lg">
                    {initials || '?'}
                </div>
                <div className="flex flex-col overflow-hidden">
                    <h3 className="font-semibold text-lg truncate leading-tight group-hover:text-primary transition-colors">
                        {student.fullName}
                    </h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                        <Hash className="w-3 h-3" />
                        {student.registration}
                    </p>
                </div>
            </CardHeader>

            <CardContent className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex flex-col gap-1 p-2 rounded-lg bg-secondary/30">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Turma</span>
                        <span className="font-medium flex items-center gap-1 truncate">
                            <BookOpen className="w-3 h-3 text-primary" />
                            {enrollment?.class?.name || 'N/A'}
                        </span>
                    </div>
                    <div className="flex flex-col gap-1 p-2 rounded-lg bg-secondary/30">
                        <span className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Ano</span>
                        <span className="font-medium flex items-center gap-1">
                            <Calendar className="w-3 h-3 text-primary" />
                            {enrollment?.year || 'N/A'}
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-2 border-t pt-4">
                    <div className="flex gap-1">
                        <Badge variant="outline" className={cn(
                            "text-[10px] font-medium px-2 py-0 border-none bg-blue-50 text-blue-700",
                            student.gender === 'FEMALE' && "bg-pink-50 text-pink-700"
                        )}>
                            {student.gender === 'MALE' ? 'Masc' : student.gender === 'FEMALE' ? 'Fem' : 'N/A'}
                        </Badge>
                        {enrollment?.shift && (
                            <Badge variant="outline" className="text-[10px] font-medium px-2 py-0 border-none bg-green-50 text-green-700">
                                {enrollment.shift}
                            </Badge>
                        )}
                    </div>

                    <div className="flex gap-2">
                        <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-blue-50 hover:text-blue-600 transition-colors" asChild>
                            <Link href={`/student/${student.id}/edit`}>
                                <Edit2 className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 hover:bg-red-50 hover:text-red-600 transition-colors"
                            onClick={() => onDelete(student.id)}
                        >
                            <Trash2 className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    )
}
