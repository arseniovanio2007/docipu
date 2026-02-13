export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Gender, Shift } from '@/generated/prisma/enums'
import { EnrollmentStatus } from '@/generated/prisma/enums'


const studentPatchSchema = z.object({
  fullName: z.string().min(3).optional(),
  registration: z.string().optional(),
  processNumber: z.string().optional(),

  bi: z.string().optional(),

  birthDate: z.preprocess((arg) => {
    const date = new Date(arg as string)
    return isNaN(date.getTime()) ? undefined : date
  }, z.date()),

  gender: z.nativeEnum(Gender).optional(),

  address: z.string().optional(),

  parentName: z.string().optional(),
  parentBi: z.string().optional(),
  parentPhone: z.string().optional(),
  parentEmail: z.string().email().optional(),

  locker: z.string().optional(),
  drawer: z.string().optional(),
  row: z.string().optional(),
  column: z.string().optional(),
  cell: z.string().optional(),

  active: z.boolean().optional(),

  // Enrollment
  classId: z.string().optional(),
  year: z.number().int().optional(),
  shift: z.nativeEnum(Shift).optional(),
})


// ==================== GET BY ID ====================

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json({ error: 'ID inválido' }, { status: 400 })
    }

    const student = await prisma.student.findUnique({
      where: { id },
      include: {
        enrollments: { include: { class: true } },
      },
    })

    if (!student) {
      return NextResponse.json(
        { error: 'Aluno não encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json(student)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Erro interno' }, { status: 500 })
  }
}

// ==================== PATCH UPDATE ====================

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { error: 'ID do aluno não informado' },
        { status: 400 }
      )
    }

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = studentPatchSchema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )
    }

    const { classId, year, shift, birthDate, ...studentData } = validation.data

    const cleanStudentData = {
      ...studentData,
      birthDate: birthDate ? new Date(birthDate) : undefined,
      locker: studentData.locker || undefined,
      drawer: studentData.drawer || undefined,
      row: studentData.row || undefined,
      column: studentData.column || undefined,
      cell: studentData.cell || undefined,
      gender: studentData.gender || undefined,
    }

    const existingEnrollment = await prisma.enrollment.findFirst({
      where: { studentId: id, status: 'ACTIVE' },
    })

    const enrollmentData =
      classId || year || shift
        ? existingEnrollment
          ? {
            update: {
              where: { id: existingEnrollment.id },
              data: {
                ...(classId && { classId }),
                ...(year && { year }),
                ...(shift && { shift }),
              },
            },
          }
          : {
            create: {
              classId: classId!,
              year: year!,
              shift: shift!,
              status: EnrollmentStatus.ACTIVE, // ✅ correto
            },
          }
        : undefined

    const updatedStudent = await prisma.student.update({
      where: { id },
      data: {
        ...cleanStudentData,
        ...(enrollmentData && { enrollments: enrollmentData }),
      },
      include: { enrollments: { include: { class: true } } },
    })

    return NextResponse.json(updatedStudent)
  } catch (error) {
    console.error(error)
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}


// ==================== DELETE ====================

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    if (!id) {
      return NextResponse.json(
        { error: 'ID do aluno não informado' },
        { status: 400 }
      )
    }

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    await prisma.student.delete({ where: { id } })

    return NextResponse.json({ message: 'Aluno deletado com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

