'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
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
  photos?: string[]
  active: boolean
}

export default function NewRoomPage() {
  const router = useRouter()
  const [form, setForm] = useState<RoomForm>({
    name: '',
    type: 'NORMAL',
    capacity: 30,
    description: '',
    block: '',
    floor: '',
    photos: [],
    active: true,
  })

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()

    const token = localStorage.getItem('accessToken')
    if (!token) {
      alert('Usuário não autenticado')
      return
    }

    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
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
        alert('Erro ao criar a sala')
      }
    } catch (err) {
      console.error(err)
      alert('Erro ao criar a sala')
    }
  }

  return (
    <div className="p-6 max-w-xl space-y-6">
      <h1 className="text-2xl font-bold">Nova Sala Física</h1>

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

        <Button type="submit">Criar Sala</Button>
      </form>
    </div>
  )
}
