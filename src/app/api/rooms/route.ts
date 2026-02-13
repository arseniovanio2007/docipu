'use server'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Prisma, RoomType } from '@/generated/prisma/client'

// =======================
// SCHEMA DE VALIDAÇÃO
// =======================
const roomSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['NORMAL', 'LABORATORY']),
  capacity: z.number().int().optional().default(30),
  description: z.string().optional(),
  block: z.string().optional(),
  floor: z.string().optional(),
  active: z.boolean().optional(),
})

// =======================
// POST /api/rooms
// =======================
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = roomSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const data: Prisma.RoomCreateInput = {
      name: validation.data.name,
      type: validation.data.type as RoomType,
      capacity: validation.data.capacity,
      description: validation.data.description,
      block: validation.data.block,
      floor: validation.data.floor,
      active: validation.data.active ?? true,
    }

    const room = await prisma.room.create({ data })
    return NextResponse.json(room, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// GET /api/rooms
// =======================
export async function GET() {
  try {
    const rooms = await prisma.room.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(rooms)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
