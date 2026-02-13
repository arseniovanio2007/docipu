export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { SendStatus } from '@/generated/prisma/enums'
import { Prisma } from '@/generated/prisma/client'

// ==========================
// Função utilitária para filtros de datas
// ==========================
function dateFilter(from?: string, to?: string) {
  if (!from && !to) return undefined
  return {
    gte: from ? new Date(from) : undefined,
    lte: to ? new Date(to) : undefined,
  }
}

// ==========================
// GET /api/document-sending → listar envios do usuário (com filtros)
// ==========================
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const schema = z.object({
      status: z.nativeEnum(SendStatus).optional(),
      recipient: z.string().optional(),
      createdFrom: z.string().optional(),
      createdTo: z.string().optional(),
    })
    const validation = schema.safeParse(Object.fromEntries(url.searchParams))
    if (!validation.success)
      return NextResponse.json({ error: 'Query inválida', details: validation.error.issues }, { status: 400 })

    const { status, recipient, createdFrom, createdTo } = validation.data

    const sendings = await prisma.documentSending.findMany({
      where: {
        senderId: auth.user.id,
        ...(status && { status }),
        ...(recipient && { recipient: { contains: recipient, mode: 'insensitive' } }),
        sentAt: dateFilter(createdFrom, createdTo),
      },
      include: { sender: true },
      orderBy: { sentAt: 'desc' },
    })

    return NextResponse.json(sendings)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// POST /api/document-sending → criar novo envio
// ==========================
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const schema = z.object({
      type: z.string(),
      recipient: z.string(),
      department: z.string(),
      fileUrl: z.string(),
      fileName: z.string(),
      fileSize: z.number(),
      mimeType: z.string(),
      message: z.string().optional(),
      status: z.nativeEnum(SendStatus).default(SendStatus.SENT),
    })

    const validation = schema.safeParse(body)
    if (!validation.success)
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const sending = await prisma.documentSending.create({
      data: {
        ...validation.data,
        senderId: auth.user.id,
      },
      include: { sender: true },
    })

    return NextResponse.json(sending, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// GET /api/document-sending/:id
// ==========================
export async function GET_BY_ID(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const sending = await prisma.documentSending.findUnique({
      where: { id: params.id },
      include: { sender: true },
    })

    if (!sending) return NextResponse.json({ error: 'Envio não encontrado' }, { status: 404 })

    return NextResponse.json(sending)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// PATCH /api/document-sending/:id → atualizar status, processedAt, deliveredAt
// ==========================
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
      include: { sender: true },
    })

    return NextResponse.json(sending)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// DELETE /api/document-sending/:id
// ==========================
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
