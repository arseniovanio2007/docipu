export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { EnrollmentStatus, Shift } from '@/generated/prisma/enums'

// Query params para listagem
const querySchema = z.object({
  studentId: z.string().optional(),
  classId: z.string().optional(),
  year: z.number().int().optional(),
  status: z.nativeEnum(EnrollmentStatus).optional(),
})

// POST body schema
const enrollmentSchema = z.object({
  studentId: z.string(),
  classId: z.string(),
  year: z.number().int(),
  shift: z.nativeEnum(Shift),
  status: z.nativeEnum(EnrollmentStatus),
})

// ==========================
// GET /enrollments
// ==========================
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const rawQuery = Object.fromEntries(url.searchParams)
    const parsedQuery = { ...rawQuery, year: rawQuery.year ? Number(rawQuery.year) : undefined }

    const validation = querySchema.safeParse(parsedQuery)
    if (!validation.success)
      return NextResponse.json({ error: 'Query inválida', details: validation.error.issues }, { status: 400 })

    const enrollments = await prisma.enrollment.findMany({
      where: {
        ...(validation.data.studentId && { studentId: validation.data.studentId }),
        ...(validation.data.classId && { classId: validation.data.classId }),
        ...(validation.data.year && { year: validation.data.year }),
        ...(validation.data.status && { status: validation.data.status }),
      },
      orderBy: { createdAt: 'desc' },
      include: { student: true, class: true },
    })

    return NextResponse.json(enrollments)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// POST /enrollments
// ==========================
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = enrollmentSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const enrollment = await prisma.enrollment.create({ data: validation.data })
    return NextResponse.json(enrollment, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
