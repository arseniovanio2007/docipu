'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

type Room = {
  id: string
  name: string
}

type Course = {
  id: string
  name: string
}

export default function EditClassRoomPage() {
  const router = useRouter()
  const params = useParams()
  const classRoomId = params.id as string

  const [name, setName] = useState('')
  const [grade, setGrade] = useState('')
  const [section, setSection] = useState('')
  const [year, setYear] = useState<number>(new Date().getFullYear())
  const [shift, setShift] = useState<'MANHÃ' | 'TARDE'>('MANHÃ')
  const [capacity, setCapacity] = useState(30)
  const [roomId, setRoomId] = useState<string | undefined>()
  const [courseId, setCourseId] = useState<string | undefined>()

  const [rooms, setRooms] = useState<Room[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 🔹 Carregar dados da turma + rooms + courses
  useEffect(() => {
    if (!classRoomId) return

    const token = localStorage.getItem('accessToken')
    if (!token) {
      setError('Usuário não autenticado')
      setLoading(false)
      return
    }

    const fetchData = async () => {
      try {
        const [classRes, roomsRes, coursesRes] = await Promise.all([
          fetch(`/api/classRooms/${classRoomId}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/rooms', {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch('/api/courses', {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ])

        const classData = await classRes.json()
        const roomsData = await roomsRes.json()
        const coursesData = await coursesRes.json()

        if (!classRes.ok) {
          setError(classData.error || 'Turma não encontrada')
          return
        }

        // Preencher formulário
        setName(classData.name)
        setGrade(classData.grade)
        setSection(classData.section)
        setYear(classData.year)
        setShift(classData.shift)
        setCapacity(classData.capacity)
        setRoomId(classData.room?.id)
        setCourseId(classData.course?.id)

        setRooms(Array.isArray(roomsData) ? roomsData : [])
        setCourses(Array.isArray(coursesData) ? coursesData : [])
      } catch (err) {
        console.error(err)
        setError('Erro ao carregar dados da turma')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [classRoomId])

  // 🔹 Submit edição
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
      const res = await fetch(`/api/classRooms/${classRoomId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name,
          grade,
          section,
          year,
          shift,
          capacity,
          roomId,
          courseId,
        }),
      })

      const data = await res.json()
      if (res.ok) {
        router.push('/classrooms')
      } else {
        setError(data.error || 'Erro ao atualizar turma')
      }
    } catch (err) {
      console.error(err)
      setError('Erro ao atualizar turma')
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <p className="p-6">Carregando turma...</p>
  if (error) return <p className="p-6 text-red-500">{error}</p>

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Editar Turma</h1>
        <Link href="/classrooms">
          <Button variant="outline">Voltar</Button>
        </Link>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1 font-medium">Nome</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Classe</label>
            <input
              value={grade}
              onChange={(e) => setGrade(e.target.value)}
              className="w-full border rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Seção</label>
            <input
              value={section}
              onChange={(e) => setSection(e.target.value)}
              className="w-full border rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Ano</label>
            <input
              type="number"
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="w-full border rounded p-2"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Turno</label>
            <select
              value={shift}
              onChange={(e) => setShift(e.target.value as 'MANHÃ' | 'TARDE')}
              className="w-full border rounded p-2"
            >
              <option value="MANHÃ">MANHÃ</option>
              <option value="TARDE">TARDE</option>
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">Capacidade</label>
            <input
              type="number"
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              className="w-full border rounded p-2"
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">Sala</label>
            <select
              value={roomId || ''}
              onChange={(e) => setRoomId(e.target.value || undefined)}
              className="w-full border rounded p-2"
            >
              <option value="">Sem sala</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block mb-1 font-medium">Curso</label>
            <select
              value={courseId || ''}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full border rounded p-2"
              required
            >
              <option value="">Selecione</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" disabled={saving}>
            {saving ? 'Salvando...' : 'Atualizar Turma'}
          </Button>
        </div>
      </form>
    </div>
  )
}
