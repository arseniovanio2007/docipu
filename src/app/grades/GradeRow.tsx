'use client'

import { Grade } from '@/generated/prisma/client';
import { Trash2, FileText } from 'lucide-react'

interface GradeRowProps {
  grade: Grade & { class: { name: string }; createdBy: { name: string } }
  onDelete: (id: string) => void
}

export default function GradeRow({ grade, onDelete }: GradeRowProps) {
  return (
    <tr>
      <td className="border p-2">{grade.subject}</td>
      <td className="border p-2">{grade.class.name}</td>
      <td className="border p-2">{grade.period}</td>
      <td className="border p-2">{grade.year}</td>
      <td className="border p-2">{grade.status}</td>
      <td className="border p-2">
        {grade.fileUrl ? (
          <a href={grade.fileUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1">
            <FileText size={16} /> Ver
          </a>
        ) : (
          '—'
        )}
      </td>
      <td className="border p-2">{grade.createdBy.name}</td>
      <td className="border p-2">
        <button
          onClick={() => onDelete(grade.id)}
          className="text-red-500 flex items-center gap-1"
        >
          <Trash2 size={16} /> Deletar
        </button>
      </td>
    </tr>
  )
}
