export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Gender, Shift, Role } from '@/generated/prisma/enums'

// ==================== SCHEMAS ====================

const querySchema = z.object({
  fullName: z.string().optional(),
  registration: z.string().optional(),
  processNumber: z.string().optional(),
  bi: z.string().optional(),
  gender: z.nativeEnum(Gender).optional(),
  classId: z.string().optional(),
  year: z.number().int().optional(),
  shift: z.nativeEnum(Shift).optional(),
  active: z.boolean().optional(),
})

const studentSchema = z.object({
  fullName: z.string().min(3),
  registration: z.string().min(1),
  processNumber: z.string().min(1),
  bi: z.string().optional(),
  birthDate: z.preprocess(arg => {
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

  // Enrollment (não vai direto no Student!)
  classId: z.string(),
  year: z.number().int(),
  shift: z.nativeEnum(Shift),
})


// ==================== GET LIST ====================

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const queryObj = Object.fromEntries(url.searchParams)
    const validation = querySchema.safeParse({
      ...queryObj,
      year: queryObj.year ? Number(queryObj.year) : undefined,
    })
    if (!validation.success)
      return NextResponse.json(
        { error: 'Query inválida', details: validation.error.issues },
        { status: 400 }
      )

    const students = await prisma.student.findMany({
      where: {
        ...(validation.data.fullName && {
          fullName: { contains: validation.data.fullName, mode: 'insensitive' },
        }),
        ...(validation.data.registration && {
          registration: validation.data.registration,
        }),
        ...(validation.data.processNumber && {
          processNumber: validation.data.processNumber,
        }),
        ...(validation.data.bi && { bi: validation.data.bi }),
        ...(validation.data.gender && { gender: validation.data.gender }),
        ...(validation.data.active !== undefined && { active: validation.data.active }),
        ...(validation.data.classId && {
          enrollments: { some: { classId: validation.data.classId } },
        }),
        ...(validation.data.year && {
          enrollments: { some: { year: validation.data.year } },
        }),
        ...(validation.data.shift && {
          enrollments: { some: { shift: validation.data.shift } },
        }),
      },
      include: {
        enrollments: {
          include: { class: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(students)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==================== POST CREATE ====================

export async function POST(request: NextRequest) {
  try {
    const auth = await authorizeRequest(request, [
      Role.ADMIN,
      Role.DIRECTOR,
      Role.PEDAGOGIC_SECRETARY,
      Role.GENERAL_SECRETARY
    ])
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = studentSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )

    const { classId, year, shift, ...studentData } = validation.data

    const student = await prisma.student.create({
      data: {
        ...studentData, // tudo que existe na tabela Student
        enrollments: {
          create: {
            classId: classId, // só aqui!
            year: year,
            shift: shift,
            status: 'ACTIVE',
          },
        },
      },
      include: { enrollments: { include: { class: true } } },
    })


    return NextResponse.json(student, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
