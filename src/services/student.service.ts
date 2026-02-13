import { Student } from '@/types/student'

const API_URL = '/api/students'

export async function getStudents(filters: Record<string, any> = {}) {
  const params = new URLSearchParams(filters as any).toString()
  const res = await fetch(`${API_URL}?${params}`)
  if (!res.ok) throw new Error('Erro ao buscar alunos')
  return res.json() as Promise<Student[]>
}

export async function getStudent(id: string) {
  const res = await fetch(`${API_URL}/${id}`)
  if (!res.ok) throw new Error('Aluno não encontrado')
  return res.json() as Promise<Student>
}

export async function createStudent(data: Partial<Student>) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Erro ao criar aluno')
  return res.json()
}

export async function updateStudent(id: string, data: Partial<Student>) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error('Erro ao atualizar aluno')
  return res.json()
}

export async function deleteStudent(id: string) {
  const res = await fetch(`${API_URL}/${id}`, {
    method: 'DELETE',
  })
  if (!res.ok) throw new Error('Erro ao deletar aluno')
}
