'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'

type Room = {
  id: string
  name: string
  type: 'NORMAL' | 'LABORATORY'
  capacity: number
  description?: string
  block?: string
  floor?: string
  active: boolean
}

export default function RoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([])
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

    const fetchRooms = async () => {
      try {
        const res = await fetch('/api/rooms', {
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        setRooms(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Erro ao carregar salas:', err)
        setError('Erro ao carregar salas')
      } finally {
        setLoading(false)
      }
    }

    fetchRooms()
  }, [])

  const handleDeactivate = async (roomId: string) => {
    if (!confirm('Deseja desativar esta sala?')) return

    const token = localStorage.getItem('accessToken')
    if (!token) return

    try {
      const res = await fetch(`/api/rooms/${roomId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (res.ok) {
        setRooms((prev) => prev.filter((r) => r.id !== roomId))
      } else {
        console.error('Erro ao desativar sala:', data)
        alert(data.error || 'Erro ao desativar sala')
      }
    } catch (err) {
      console.error('Erro ao desativar sala:', err)
      alert('Erro ao desativar sala')
    }
  }

  if (loading) return <p className="p-6">Carregando salas...</p>
  if (error) return <p className="p-6 text-red-500">{error}</p>

  return (
    <div className="p-6 space-y-6">
      {/* Cabeçalho fixo: título à esquerda, botão à direita */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Salas</h1>
        <Link href="/room/create" passHref>
          <Button asChild>
            <span>Criar Sala</span>
          </Button>
        </Link>
      </div>

      {/* Nenhuma sala */}
      {rooms.length === 0 && <p>Nenhuma sala encontrada.</p>}

      {/* Desktop: tabela */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full min-w-[600px] border-collapse">
          <thead>
            <tr className="border-b bg-gray-100">
              <th className="text-left p-2">Nome</th>
              <th className="text-left p-2">Tipo</th>
              <th className="text-left p-2">Capacidade</th>
              <th className="text-left p-2">Bloco</th>
              <th className="text-left p-2">Andar</th>
              <th className="text-left p-2">Ativo</th>
              <th className="text-left p-2">Ações</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((room) => (
              <tr key={room.id} className="border-b hover:bg-gray-50">
                <td className="p-2">{room.name}</td>
                <td className="p-2">{room.type === 'NORMAL' ? 'Sala Normal' : 'Laboratório'}</td>
                <td className="p-2">{room.capacity}</td>
                <td className="p-2">{room.block || '-'}</td>
                <td className="p-2">{room.floor || '-'}</td>
                <td className="p-2">{room.active ? 'Sim' : 'Não'}</td>
                <td className="p-2 flex flex-wrap gap-2">
                  <Link href={`/room/${room.id}/edit`} passHref>
                    <Button size="sm" asChild>
                      <span>Editar</span>
                    </Button>
                  </Link>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => handleDeactivate(room.id)}
                  >
                    Desativar
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: cards */}
      <div className="md:hidden flex flex-col gap-4">
        {rooms.map((room) => (
          <div
            key={room.id}
            className="border rounded-lg p-4 shadow-sm bg-white flex flex-col gap-2"
          >
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-lg">{room.name}</h2>
              <span className={`px-2 py-1 rounded text-sm ${
                room.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}>
                {room.active ? 'Ativo' : 'Inativo'}
              </span>
            </div>
            <p><strong>Tipo:</strong> {room.type === 'NORMAL' ? 'Sala Normal' : 'Laboratório'}</p>
            <p><strong>Capacidade:</strong> {room.capacity}</p>
            {room.block && <p><strong>Bloco:</strong> {room.block}</p>}
            {room.floor && <p><strong>Andar:</strong> {room.floor}</p>}
            <div className="flex gap-2 mt-2 flex-wrap">
              <Link href={`/room/${room.id}/edit`} passHref>
                <Button size="sm" asChild>
                  <span>Editar</span>
                </Button>
              </Link>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDeactivate(room.id)}
              >
                Desativar
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
