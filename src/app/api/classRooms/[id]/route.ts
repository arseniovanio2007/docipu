'use server'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Shift, Prisma } from '@/generated/prisma/client'

// =======================
// PATCH Schema
// =======================
const classRoomUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  grade: z.string().min(1).optional(),
  section: z.string().min(1).optional(),
  year: z.number().int().optional(),
  capacity: z.number().int().optional(),
  shift: z.nativeEnum(Shift).optional(),
  roomId: z.string().optional(),
  courseId: z.string().optional(),
  active: z.boolean().optional(),
})

// =======================
// GET /api/classrooms/:id
// =======================
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // params é Promise
) {
  try {
    const { id } = await context.params // desenrola a Promise

    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const classRoom = await prisma.classRoom.findUnique({
      where: { id },
      include: { room: true, course: true },
    })

    if (!classRoom) return NextResponse.json({ error: 'Turma não encontrada' }, { status: 404 })
    return NextResponse.json(classRoom)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// PATCH /api/classRooms/:id
// =======================
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    // ✅ params vem como Promise no Next
    const { id } = await context.params

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()

    const validation = classRoomUpdateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )
    }

    // ✅ Remove IDs de relação antes de enviar ao Prisma
    const {
      roomId,
      courseId,
      ...scalarData
    } = validation.data

    const data: Prisma.ClassRoomUpdateInput = {
      ...scalarData,

      ...(roomId && {
        room: {
          connect: { id: roomId },
        },
      }),

      ...(courseId && {
        course: {
          connect: { id: courseId },
        },
      }),
    }

    const updated = await prisma.classRoom.update({
      where: { id },
      data,
      include: {
        room: true,
        course: true,
      },
    })

    return NextResponse.json(updated)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}


// =======================
// DELETE /api/classrooms/:id
// =======================
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const deleted = await prisma.classRoom.update({
      where: { id },
      data: { active: false }, // soft delete
    })

    return NextResponse.json({ message: 'Turma desativada com sucesso', classRoom: deleted })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
