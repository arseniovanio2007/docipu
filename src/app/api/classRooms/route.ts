'use server'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Shift, Prisma } from '@/generated/prisma/client'

// =======================
// QUERY SCHEMA PARA FILTROS
// =======================
const querySchema = z.object({
  year: z.preprocess((v) => (v ? Number(v) : undefined), z.number().int().optional()),
  grade: z.string().optional(),
  section: z.string().optional(),
  shift: z.nativeEnum(Shift).optional(),
})

// =======================
// POST /api/classrooms
// =======================
const classRoomCreateSchema = z.object({
  name: z.string().min(1),
  grade: z.string().min(1),
  section: z.string().min(1),
  year: z.number().int(),
  shift: z.nativeEnum(Shift),
  capacity: z.number().int().optional().default(30),
  roomId: z.string().optional(),
  courseId: z.string().min(1),
})


// =======================
// GET /api/classrooms (lista com filtros)
// =======================
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const rawQuery = Object.fromEntries(url.searchParams)
    const validation = querySchema.safeParse(rawQuery)
    if (!validation.success)
      return NextResponse.json({ error: 'Query inválida', details: validation.error.issues }, { status: 400 })

    const { year, grade, section, shift } = validation.data

    const classRooms = await prisma.classRoom.findMany({
      where: {
        active: true,
        ...(year && { year }),
        ...(grade && { grade }),
        ...(section && { section }),
        ...(shift && { shift }),
      },
      include: { room: true, course: true },
      orderBy: { year: 'desc' },
    })

    return NextResponse.json(classRooms)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// POST /api/classrooms (criar turma)
// =======================
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = classRoomCreateSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const data: Prisma.ClassRoomCreateInput = {
      name: validation.data.name,
      grade: validation.data.grade,
      section: validation.data.section,
      year: validation.data.year,
      shift: validation.data.shift,
      capacity: validation.data.capacity,
      course: { connect: { id: validation.data.courseId } },
      ...(validation.data.roomId && { room: { connect: { id: validation.data.roomId } } }),
    }

    const classRoom = await prisma.classRoom.create({
      data,
      include: { room: true, course: true },
    })

    return NextResponse.json(classRoom, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

