'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { StudentsForm } from '../components/student-form'
import { ArrowLeft, UserPlus, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { createStudent } from '@/services/student.service'

export default function CreateStudentPage() {
  const router = useRouter()
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchClasses = async () => {
      const token = localStorage.getItem('accessToken')
      try {
        const res = await fetch('/api/classRooms', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (res.ok) setClasses(data)
        else setError(data.error || 'Erro ao carregar turmas')
      } catch (err) {
        console.error(err)
        setError('Erro ao carregar turmas')
      } finally {
        setLoading(false)
      }
    }
    fetchClasses()
  }, [])

  const handleSubmit = async (data: any) => {
    try {
      await createStudent(data)
      alert('Aluno criado com sucesso!')
      router.push('/student')
    } catch (err: any) {
      alert(err.message || 'Erro ao criar aluno')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Preparando formulário...</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-4 md:p-8 space-y-8">
      {/* Header Section */}
      <div className="relative overflow-hidden bg-white rounded-3xl p-6 md:p-8 border border-slate-200 shadow-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <Link href="/student" className="text-primary hover:underline text-sm flex items-center gap-1 mb-2">
              <ArrowLeft className="w-4 h-4" />
              Voltar para a lista
            </Link>
            <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-2">
              <UserPlus className="w-8 h-8 text-primary" />
              Novo Aluno
            </h1>
            <p className="text-muted-foreground">
              Preencha os dados abaixo para matricular um novo aluno no sistema.
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto bg-white/40 backdrop-blur-md rounded-3xl p-4 md:p-8 border border-white/20 shadow-xl">
        {error ? (
          <div className="bg-red-50 border border-red-200 text-red-700 p-6 rounded-2xl">
            <p className="text-center font-medium">{error}</p>
          </div>
        ) : (
          <StudentsForm
            classrooms={classes}
            onSubmit={handleSubmit}
          />
        )}
      </div>
    </div>
  )
}
