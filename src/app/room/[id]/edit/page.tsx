'use client'

import { useEffect, useState } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

type RoomForm = {
  name: string
  type: 'NORMAL' | 'LABORATORY'
  capacity: number
  description: string
  block: string
  floor: string
  active: boolean
}

export default function EditRoomPage() {
  const router = useRouter()
  const { id } = useParams()
  const [form, setForm] = useState<RoomForm>({
    name: '',
    type: 'NORMAL',
    capacity: 30,
    description: '',
    block: '',
    floor: '',
    active: true,
  })
  const [loading, setLoading] = useState(true)

  // ===== Carregar dados da sala =====
  useEffect(() => {
    if (!id) return
    const token = localStorage.getItem('accessToken')
    if (!token) return

    fetch(`/api/rooms/${id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.json())
      .then((data) => {
        setForm({
          name: data.name,
          type: data.type,
          capacity: data.capacity,
          description: data.description || '',
          block: data.block || '',
          floor: data.floor || '',
          active: data.active,
        })
      })
      .finally(() => setLoading(false))
  }, [id])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!id) return

    const token = localStorage.getItem('accessToken')
    if (!token) {
      alert('Usuário não autenticado')
      return
    }

    try {
      const res = await fetch(`/api/rooms/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      })

      if (res.ok) {
        router.push('/room')
      } else {
        const error = await res.json()
        console.error(error)
        alert('Erro ao atualizar a sala')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao atualizar a sala')
    }
  }

  if (loading) return <p>Carregando...</p>

  return (
    <div className="p-6 max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Editar Sala Física</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Nome */}
        <div>
          <Label>Nome da Sala</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>

        {/* Tipo */}
        <div>
          <Label>Tipo de Sala</Label>
          <select
            className="w-full border rounded p-2"
            value={form.type}
            onChange={(e) =>
              setForm({ ...form, type: e.target.value as 'NORMAL' | 'LABORATORY' })
            }
          >
            <option value="NORMAL">Sala Normal</option>
            <option value="LABORATORY">Laboratório</option>
          </select>
        </div>

        {/* Capacidade */}
        <div>
          <Label>Capacidade</Label>
          <Input
            type="number"
            value={form.capacity}
            onChange={(e) =>
              setForm({ ...form, capacity: Number(e.target.value) })
            }
          />
        </div>

        {/* Descrição */}
        <div>
          <Label>Descrição</Label>
          <Input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>

        {/* Bloco */}
        <div>
          <Label>Bloco</Label>
          <select
            className="w-full border rounded p-2"
            value={form.block}
            onChange={(e) => setForm({ ...form, block: e.target.value })}
          >
            <option value="">Selecione o bloco</option>
            <option value="1">Bloco 1</option>
            <option value="2">Bloco 2</option>
          </select>
        </div>

        {/* Andar */}
        <div>
          <Label>Andar</Label>
          <select
            className="w-full border rounded p-2"
            value={form.floor}
            onChange={(e) => setForm({ ...form, floor: e.target.value })}
          >
            <option value="">Selecione o andar</option>
            <option value="1">Primeiro</option>
            <option value="2">Segundo</option>
          </select>
        </div>

        {/* Ativo */}
        <div className="flex items-center space-x-2">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
          />
          <Label>Ativo</Label>
        </div>

        <Button type="submit">Salvar Alterações</Button>
      </form>
    </div>
  )
}

console.log("token expirado, continua até maio")
