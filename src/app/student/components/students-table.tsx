'use client'

import { Student } from '@/types/student'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Trash } from 'lucide-react'
import { deleteStudent } from '@/lib/student'
import { useRouter } from 'next/navigation'

export function StudentsTable({ students }: { students: Student[] }) {
  const router = useRouter()

  async function handleDelete(id: string) {
    if (!confirm('Tem certeza que deseja deletar?')) return
    await deleteStudent(id)
    router.refresh()
  }

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nome</TableHead>
            <TableHead>Matrícula</TableHead>
            <TableHead>Turma</TableHead>
            <TableHead>Ano</TableHead>
            <TableHead className="text-right">Ações</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {students.map(student => {
            const enrollment = student.enrollments[0]
            return (
              <TableRow key={student.id}>
                <TableCell>{student.fullName}</TableCell>
                <TableCell>{student.registration}</TableCell>
                <TableCell>{enrollment?.class?.name}</TableCell>
                <TableCell>{enrollment?.year}</TableCell>
                <TableCell className="text-right space-x-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/students/${student.id}`}>Editar</Link>
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(student.id)}
                  >
                    <Trash className="w-4 h-4" />
                  </Button>
                </TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}
