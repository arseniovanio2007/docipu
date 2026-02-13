'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type Classroom = {
  id: string
  name: string
  grade: string
  section: string
  year: number
  shift: string
  capacity: number
  room?: { name: string }
  course?: { name: string }
}

export default function ClassroomsPage() {
  const [classrooms, setClassrooms] = useState<Classroom[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const token = localStorage.getItem('accessToken')
    if (!token) {
      setError('Usuário não autenticado')
      setLoading(false)
      return
    }

    const fetchClassrooms = async () => {
      try {
        const res = await fetch('/api/classRooms', {
          headers: { Authorization: `Bearer ${token}` },
        })

        const data = await res.json()
        if (res.ok) {
          setClassrooms(data)
        } else {
          setError(data.error || 'Erro ao carregar turmas')
        }
      } catch (err) {
        console.error(err)
        setError('Erro ao carregar turmas')
      } finally {
        setLoading(false)
      }
    }

    fetchClassrooms()
  }, [])

  const handleDelete = async (id: string) => {
    const confirmDelete = confirm('Tem certeza que deseja desativar esta turma?')
    if (!confirmDelete) return

    const token = localStorage.getItem('accessToken')
    if (!token) {
      alert('Usuário não autenticado')
      return
    }

    try {
      const res = await fetch(`/api/classRooms/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await res.json()

      if (res.ok) {
        // remove da lista (soft delete)
        setClassrooms((prev) => prev.filter((cls) => cls.id !== id))
      } else {
        alert(data.error || 'Erro ao desativar turma')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao desativar turma')
    }
  }

  if (loading) return <p className="p-6">Carregando turmas...</p>
  if (error) return <p className="p-6 text-red-500">{error}</p>

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Turmas</h1>
        <Link href="/classrooms/create">
          <Button>Criar Turma</Button>
        </Link>
      </div>

      <table className="w-full border-collapse border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-2">Nome</th>
            <th className="border p-2">Curso</th>
            <th className="border p-2">Ano</th>
            <th className="border p-2">Classe</th>
            <th className="border p-2">Seção</th>
            <th className="border p-2">Turno</th>
            <th className="border p-2">Capacidade</th>
            <th className="border p-2">Sala</th>
            <th className="border p-2">Ações</th>
          </tr>
        </thead>
        <tbody>
          {classrooms.map((cls) => (
            <tr key={cls.id}>
              <td className="border p-2">{cls.name}</td>
              <td className="border p-2">{cls.course?.name || '-'}</td>
              <td className="border p-2">{cls.year}</td>
              <td className="border p-2">{cls.grade}</td>
              <td className="border p-2">{cls.section}</td>
              <td className="border p-2">{cls.shift}</td>
              <td className="border p-2">{cls.capacity}</td>
              <td className="border p-2">{cls.room?.name || '-'}</td>
              <td className="border p-2 space-x-2">
                <Link href={`/classrooms/${cls.id}/edit`}>
                  <Button variant="outline" size="sm">
                    Editar
                  </Button>
                </Link>

                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(cls.id)}
                >
                  Excluir
                </Button>
              </td>
            </tr>
          ))}

          {classrooms.length === 0 && (
            <tr>
              <td colSpan={9} className="border p-4 text-center text-gray-500">
                Nenhuma turma encontrada
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
