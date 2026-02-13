'use client'

import { useState, useEffect } from 'react'
import { GradeStatus } from '@/generated/prisma/enums'
import { UploadCloud } from 'lucide-react'

interface ClassRoom {
  id: string
  name: string
}

interface GradeFormProps {
  grade?: {
    id: string
    subject: string
    classId: string
    period: string
    year: number
    status: GradeStatus
    observations?: string
    fileUrl?: string
  }
  onSuccess?: () => void
}

interface FormData {
  subject: string
  classId: string
  period: string
  year: string
  status: GradeStatus
  file: File | null
  observations: string
}

export default function GradeForm({ grade, onSuccess }: GradeFormProps) {
  const [formData, setFormData] = useState<FormData>({
    subject: grade?.subject || '',
    classId: grade?.classId || '',
    period: grade?.period || '',
    year: grade?.year.toString() || '',
    status: grade?.status || GradeStatus.PENDING,
    file: null,
    observations: grade?.observations || ''
  })

  const [classes, setClasses] = useState<ClassRoom[]>([])
  const [loading, setLoading] = useState(false)

  // Buscar turmas para select
  useEffect(() => {
    fetch('/api/classroom')
      .then(res => res.json())
      .then(data => setClasses(data))
      .catch(err => console.error(err))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const fd = new FormData()
      fd.append('subject', formData.subject)
      fd.append('classId', formData.classId)
      fd.append('period', formData.period)
      fd.append('year', formData.year)
      fd.append('status', formData.status)
      fd.append('observations', formData.observations)
      if (formData.file) fd.append('file', formData.file)

      const url = grade ? `/api/grade/${grade.id}` : '/api/grade'
      const method = grade ? 'PATCH' : 'POST'

      const res = await fetch(url, { method, body: fd })
      if (!res.ok) throw new Error('Erro ao salvar pauta')

      setFormData({
        subject: '',
        classId: '',
        period: '',
        year: '',
        status: GradeStatus.PENDING,
        file: null,
        observations: ''
      })

      onSuccess?.()
    } catch (err) {
      console.error(err)
      alert('Erro ao salvar pauta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 border rounded shadow-md">
      <input
        type="text"
        placeholder="Disciplina"
        className="input"
        value={formData.subject}
        onChange={e => setFormData({ ...formData, subject: e.target.value })}
      />

      <select
        className="input"
        value={formData.classId}
        onChange={e => setFormData({ ...formData, classId: e.target.value })}
      >
        <option value="">Selecione uma turma</option>
        {classes.map(c => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <input
        type="text"
        placeholder="Período"
        className="input"
        value={formData.period}
        onChange={e => setFormData({ ...formData, period: e.target.value })}
      />

      <input
        type="number"
        placeholder="Ano"
        className="input"
        value={formData.year}
        onChange={e => setFormData({ ...formData, year: e.target.value })}
      />

      <select
        className="input"
        value={formData.status}
        onChange={e => setFormData({ ...formData, status: e.target.value as GradeStatus })}
      >
        {Object.values(GradeStatus).map(s => (
          <option key={s} value={s}>{s}</option>
        ))}
      </select>

      <textarea
        placeholder="Observações"
        className="input"
        value={formData.observations}
        onChange={e => setFormData({ ...formData, observations: e.target.value })}
      />

      <input
        type="file"
        onChange={e => setFormData({ ...formData, file: e.target.files?.[0] || null })}
      />

      <button
        type="submit"
        className="btn flex items-center justify-center gap-2"
        disabled={loading}
      >
        <UploadCloud size={20} />
        {grade ? 'Atualizar' : 'Criar'} Pauta
      </button>
    </form>
  )
}
