export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { SendStatus } from '@/generated/prisma/enums'
import { Prisma } from '@/generated/prisma/client'

// GET /api/document-sending/:id
export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const sending = await prisma.documentSending.findUnique({
      where: { id: params.id },
    })

    if (!sending) return NextResponse.json({ error: 'Envio não encontrado' }, { status: 404 })

    return NextResponse.json(sending)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// PATCH /api/document-sending/:id → atualizar status
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const schema = z.object({
      status: z.nativeEnum(SendStatus).optional(),
      processedAt: z.string().optional(),
      deliveredAt: z.string().optional(),
    })

    const validation = schema.safeParse(body)
    if (!validation.success) return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const data: Prisma.DocumentSendingUpdateInput = { ...validation.data }
    if (validation.data.processedAt) data.processedAt = new Date(validation.data.processedAt)
    if (validation.data.deliveredAt) data.deliveredAt = new Date(validation.data.deliveredAt)

    const sending = await prisma.documentSending.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json(sending)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// DELETE /api/document-sending/:id
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    await prisma.documentSending.delete({ where: { id: params.id } })

    return NextResponse.json({ message: 'Envio deletado com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
