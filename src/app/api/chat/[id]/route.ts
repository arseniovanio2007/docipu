export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Prisma } from '@/generated/prisma/client'

// =======================
// PATCH /api/messages/:id
// =======================
export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const schema = z.object({
      content: z.string().optional(),
      read: z.boolean().optional(),
      readAt: z.string().optional(),
    })

    const body = await request.json()
    const validation = schema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )
    }

    const message = await prisma.message.findUnique({
      where: { id: params.id },
    })

    if (!message) {
      return NextResponse.json({ error: 'Mensagem não encontrada' }, { status: 404 })
    }

    // 🔐 Apenas o autor pode editar
    if (message.senderId !== auth.user.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    const data: Prisma.MessageUpdateInput = {
      ...validation.data,
      ...(validation.data.readAt && {
        readAt: new Date(validation.data.readAt),
      }),
    }

    const updatedMessage = await prisma.message.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json(updatedMessage)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// DELETE /api/messages/:id
// =======================
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const message = await prisma.message.findUnique({
      where: { id: params.id },
    })

    if (!message) {
      return NextResponse.json({ error: 'Mensagem não encontrada' }, { status: 404 })
    }

    if (message.senderId !== auth.user.id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })
    }

    await prisma.message.delete({ where: { id: params.id } })

    return NextResponse.json({ message: 'Mensagem deletada com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
