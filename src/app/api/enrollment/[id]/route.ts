export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { EnrollmentStatus } from '@/generated/prisma/enums'
import { Prisma } from '@/generated/prisma/client'

// PATCH body schema
const enrollmentPatchSchema = z.object({
  studentId: z.string().optional(),
  classId: z.string().optional(),
  year: z.number().int().optional(),
  status: z.nativeEnum(EnrollmentStatus).optional(),
  completedAt: z.string().optional(), // ISO string
})

// ==========================
// GET /enrollments/:id
// ==========================
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const enrollment = await prisma.enrollment.findUnique({
      where: { id: params.id },
      include: { student: true, class: true },
    })

    if (!enrollment) return NextResponse.json({ error: 'Matrícula não encontrada' }, { status: 404 })
    return NextResponse.json(enrollment)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// PATCH /enrollments/:id
// ==========================
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = enrollmentPatchSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const data: Prisma.EnrollmentUpdateInput = {
      ...validation.data,
      completedAt: validation.data.completedAt ? new Date(validation.data.completedAt) : undefined,
    }

    const updatedEnrollment = await prisma.enrollment.update({ where: { id: params.id }, data })
    return NextResponse.json(updatedEnrollment)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// DELETE /enrollments/:id
// ==========================
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    await prisma.enrollment.delete({ where: { id: params.id } })
    return NextResponse.json({ message: 'Matrícula deletada com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
