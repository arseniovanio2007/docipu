'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type Course = {
  id: string
  name: string
  description?: string
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return

    const token = localStorage.getItem('accessToken')
    if (!token) {
      setError('Usuário não autenticado')
      setLoading(false)
      return
    }

    const fetchCourses = async () => {
      try {
        const res = await fetch('/api/courses', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        setCourses(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error(err)
        setError('Erro ao carregar cursos')
      } finally {
        setLoading(false)
      }
    }

    fetchCourses()
  }, [])

  const handleDelete = async (id: string) => {
    if (!confirm('Deseja deletar este curso?')) return

    const token = localStorage.getItem('accessToken')
    if (!token) return

    try {
      const res = await fetch(`/api/courses/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok) {
        setCourses((prev) => prev.filter((c) => c.id !== id))
      } else {
        alert(data.error || 'Erro ao deletar curso')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao deletar curso')
    }
  }

  if (loading) return <p className="p-6">Carregando cursos...</p>
  if (error) return <p className="p-6 text-red-500">{error}</p>

  return (
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Cursos</h1>
        <Link href="/courses/create">
          <Button>Criar Curso</Button>
        </Link>
      </div>

      {courses.length === 0 ? (
        <p>Nenhum curso encontrado.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr className="border-b bg-gray-100">
                <th className="text-left p-2">Nome</th>
                <th className="text-left p-2">Descrição</th>
                <th className="text-left p-2">Ações</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-b hover:bg-gray-50">
                  <td className="p-2">{course.name}</td>
                  <td className="p-2">{course.description || '-'}</td>
                  <td className="p-2 flex gap-2">
                    <Link href={`/courses/${course.id}/edit`} passHref>
                      <Button size="sm" asChild>
                        <span>Editar</span>
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleDelete(course.id)}
                    >
                      Deletar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
