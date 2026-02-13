'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

type Course = {
  id: string
  name: string
  description?: string
}

export default function EditCoursePage() {
  const router = useRouter()
  const params = useParams()
  const [course, setCourse] = useState<Course | null>(null)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!params?.id) return

    const token = localStorage.getItem('accessToken')
    if (!token) {
      setError('Usuário não autenticado')
      setLoading(false)
      return
    }

    const fetchCourse = async () => {
      try {
        const res = await fetch(`/api/courses/${params.id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (res.ok) {
          setCourse(data)
          setName(data.name)
          setDescription(data.description || '')
        } else {
          setError(data.error || 'Curso não encontrado')
        }
      } catch (err) {
        console.error(err)
        setError('Erro ao carregar curso')
      } finally {
        setLoading(false)
      }
    }

    fetchCourse()
  }, [params?.id])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    const token = localStorage.getItem('accessToken')
    if (!token) {
      setError('Usuário não autenticado')
      setSaving(false)
      return
    }

    try {
      const res = await fetch(`/api/courses/${params.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name, description }),
      })
      const data = await res.json()
      if (res.ok) {
        router.push('/courses')
      } else {
        setError(data.error || 'Erro ao atualizar curso')
      }
    } catch (err) {
      console.error(err)
      setError('Erro ao atualizar curso')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="p-6">Carregando curso...</p>
  if (error) return <p className="p-6 text-red-500">{error}</p>
  if (!course) return <p className="p-6">Curso não encontrado</p>

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Editar Curso</h1>
        <Link href="/courses">
          <Button variant="outline">Voltar</Button>
        </Link>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block mb-1 font-medium">Nome do Curso</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border rounded p-2"
            required
          />
        </div>

        <div>
          <label className="block mb-1 font-medium">Descrição</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border rounded p-2"
            rows={4}
          />
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Atualizar Curso'}
          </Button>
        </div>
      </form>
    </div>
  )
}
