'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { StudentsForm } from '../../components/student-form'
import { ArrowLeft, User, Loader2, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { getStudent, updateStudent, deleteStudent } from '@/services/student.service'
import { Student } from '@/types/student'

export default function EditStudentPage() {
  const params = useParams()
  const id = params?.id as string
  const router = useRouter()

  const [student, setStudent] = useState<Student | null>(null)
  const [classrooms, setClassrooms] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return

    const fetchData = async () => {
      try {
        const [studentData, classesRes] = await Promise.all([
          getStudent(id),
          fetch('/api/classRooms'),
        ])

        const classesData = await classesRes.json()
        if (!classesRes.ok) throw new Error(classesData.error || 'Erro ao carregar turmas')

        setStudent(studentData)
        setClassrooms(classesData)
      } catch (err: any) {
        console.error(err)
        setError(err.message || 'Erro ao carregar dados')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  const handleSubmit = async (data: any) => {
    if (!id) return
    try {
      await updateStudent(id, data)
      alert('Aluno atualizado com sucesso!')
      router.push('/student')
    } catch (err: any) {
      alert(err.message || 'Erro ao atualizar aluno')
    }
  }

  const handleDelete = async () => {
    if (!id || !confirm('Tem certeza que deseja deletar este aluno?')) return
    try {
      await deleteStudent(id)
      alert('Aluno deletado com sucesso!')
      router.push('/student')
    } catch (err: any) {
      alert(err.message || 'Erro ao deletar aluno')
    }
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-vh-screen py-20 gap-4">
        <Loader2 className="w-10 h-10 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse">Carregando dados do aluno...</p>
      </div>
    )
  }

  if (error || !student) {
    return (
      <div className="p-8 max-w-2xl mx-auto">
        <div className="bg-red-50 border border-red-200 text-red-700 p-8 rounded-3xl flex flex-col items-center gap-4 text-center">
          <AlertCircle className="w-12 h-12" />
          <div className="space-y-2">
            <h3 className="text-xl font-bold">Ops! Algo deu errado</h3>
            <p>{error || 'Não foi possível carregar os dados do aluno.'}</p>
          </div>
          <Button variant="outline" onClick={() => router.push('/student')}>
            Voltar para a Lista
          </Button>
        </div>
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
              <User className="w-8 h-8 text-primary" />
              Editar Aluno
            </h1>
            <p className="text-muted-foreground text-lg">
              Atualizando registro de <span className="text-slate-900 font-semibold">{student.fullName}</span>
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto bg-white/40 backdrop-blur-md rounded-3xl p-4 md:p-8 border border-white/20 shadow-xl">
        <StudentsForm
          student={student}
          classrooms={classrooms}
          onSubmit={handleSubmit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  )
}
