'use server'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'

// =======================
// SCHEMA DE VALIDAÇÃO PARA UPDATE
// =======================
const courseUpdateSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
})

// =======================
// GET /api/courses/:id
// =======================
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> } // params vem como Promise
) {
  try {
    const { id } = await context.params // desenrola a Promise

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
// PATCH /api/courses/:id
// =======================
export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params

    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = courseUpdateSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )

    const updated = await prisma.course.update({
      where: { id },
      data: validation.data,
    })

    return NextResponse.json(updated)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// DELETE /api/courses/:id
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

    const deleted = await prisma.course.update({
      where: { id },
      data: { active: false }, // se quiser soft delete
    })

    return NextResponse.json({ message: 'Curso desativado com sucesso', course: deleted })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
