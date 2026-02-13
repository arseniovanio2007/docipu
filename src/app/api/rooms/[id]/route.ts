'use server'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Prisma, RoomType } from '@/generated/prisma/client'

// =======================
// SCHEMA DE VALIDAÇÃO PARA UPDATE
// =======================
const roomUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  type: z.enum(['NORMAL', 'LABORATORY']).optional(),
  capacity: z.number().int().optional(),
  description: z.string().optional(),
  block: z.string().optional(),
  floor: z.string().optional(),
  active: z.boolean().optional(),
})

// =======================
// GET /api/rooms/:id
// =======================
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // params vem como Promise
) {
  try {
    const { id } = await context.params // desenrola a promise

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const course = await prisma.course.findUnique({ where: { id } })
    if (!course)
      return NextResponse.json({ error: 'Curso não encontrado' }, { status: 404 })

    return NextResponse.json(course)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}


// =======================
// PUT /api/rooms/:id
// =======================
// =======================
// PUT /api/rooms/:id
// =======================
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = roomUpdateSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )

    const data: Prisma.RoomUpdateInput = {}
    if (validation.data.name) data.name = validation.data.name
    if (validation.data.type) data.type = validation.data.type as RoomType
    if (validation.data.capacity !== undefined) data.capacity = validation.data.capacity
    if (validation.data.description !== undefined) data.description = validation.data.description
    if (validation.data.block !== undefined) data.block = validation.data.block
    if (validation.data.floor !== undefined) data.floor = validation.data.floor
    if (validation.data.active !== undefined) data.active = validation.data.active

    const room = await prisma.room.update({
      where: { id },
      data,
    })

    return NextResponse.json(room)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// DELETE /api/rooms/:id
// =======================
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const room = await prisma.room.update({
      where: { id },
      data: { active: false },
    })

    return NextResponse.json({ message: 'Sala desativada com sucesso', room })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
