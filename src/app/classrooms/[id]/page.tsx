'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type ClassRoom = {
  id: string
  name: string
  grade: string
  section: string
  year: number
  shift: string
  capacity: number
  roomId?: string
}

export default function ClassRoomDetailPage() {
  const { id } = useParams()
  //const router = useRouter()

  const [classRoom, setClassRoom] = useState<ClassRoom | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Partial<ClassRoom>>({})

  // =======================
  // FETCH SALA
  // =======================
  useEffect(() => {
    async function fetchClassRoom() {
      try {
        const token = localStorage.getItem('accessToken')
        const res = await fetch(`/api/classrooms/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        })
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Erro ao carregar a sala')
        setClassRoom(json)
        setForm(json)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro inesperado')
      } finally {
        setLoading(false)
      }
    }

    fetchClassRoom()
  }, [id])

  // =======================
  // HANDLE UPDATE
  // =======================
  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault()
    try {
      const token = localStorage.getItem('accessToken')
      const res = await fetch(`/api/classrooms/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Erro ao atualizar sala')
      setClassRoom(json)
      setEditing(false)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Erro inesperado')
    }
  }

  if (loading) return <p className="p-6">Carregando...</p>
  if (error) return <p className="p-6 text-red-500">{error}</p>
  if (!classRoom) return <p className="p-6 text-red-500">Sala não encontrada</p>

  return (
    <div className="p-6 max-w-xl space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Detalhes da Sala</h1>
        {!editing && (
          <Button onClick={() => setEditing(true)}>Editar</Button>
        )}
      </div>

      <form onSubmit={handleUpdate} className="space-y-4">
        <div>
          <Label>Nome</Label>
          <Input
            value={form.name || ''}
            readOnly={!editing}
            onChange={e => setForm({ ...form, name: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Classe</Label>
            <Input
              value={form.grade || ''}
              readOnly={!editing}
              onChange={e => setForm({ ...form, grade: e.target.value })}
            />
          </div>
          <div>
            <Label>Secção</Label>
            <Input
              value={form.section || ''}
              readOnly={!editing}
              onChange={e => setForm({ ...form, section: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label>Ano</Label>
            <Input
              type="number"
              value={form.year || ''}
              readOnly={!editing}
              onChange={e => setForm({ ...form, year: Number(e.target.value) })}
            />
          </div>
          <div>
            <Label>Turno</Label>
            <select
              className="w-full border rounded p-2"
              disabled={!editing}
              value={form.shift}
              onChange={e => setForm({ ...form, shift: e.target.value })}
            >
              <option value="MORNING">Manhã</option>
              <option value="AFTERNOON">Tarde</option>
              <option value="NIGHT">Noite</option>
            </select>
          </div>
        </div>

        <div>
          <Label>Capacidade</Label>
          <Input
            type="number"
            value={form.capacity || ''}
            readOnly={!editing}
            onChange={e => setForm({ ...form, capacity: Number(e.target.value) })}
          />
        </div>

        {editing && (
          <div className="flex gap-4">
            <Button type="submit">Salvar</Button>
            <Button type="button" variant="secondary" onClick={() => {
              setForm(classRoom)
              setEditing(false)
            }}>
              Cancelar
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}
