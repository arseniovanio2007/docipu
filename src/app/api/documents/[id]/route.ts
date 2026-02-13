export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { DocumentCategory, Priority } from '@/generated/prisma/enums'
import { Prisma } from '@/generated/prisma/client'

// ==========================
// Body validation (PATCH)
// ==========================
const documentSchema = z.object({
  title: z.string().min(3).optional(),
  subject: z.string().min(3).optional(),
  category: z.nativeEnum(DocumentCategory).optional(),
  priority: z.nativeEnum(Priority).optional(),
  studentId: z.string().optional(),
  content: z.string().optional(),
  fileUrl: z.string().url().optional(),
})

// ==========================
// GET /documents/:id
// ==========================
export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const document = await prisma.document.findUnique({
      where: { id: params.id },
      include: { sender: true, student: true },
    })

    if (!document)
      return NextResponse.json({ error: 'Documento não encontrado' }, { status: 404 })

    return NextResponse.json(document)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// PATCH /documents/:id
// ==========================
export async function PATCH(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const validation = documentSchema.safeParse(body)
    if (!validation.success)
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )

    const data: Prisma.DocumentUpdateInput = { ...validation.data }

    const updatedDocument = await prisma.document.update({
      where: { id: params.id },
      data,
      include: { sender: true, student: true },
    })

    return NextResponse.json(updatedDocument)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// DELETE /documents/:id
// ==========================
export async function DELETE(
  request: NextRequest,
  props: { params: Promise<{ id: string }> }
) {
  const params = await props.params
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    await prisma.document.delete({ where: { id: params.id } })
    return NextResponse.json({ message: 'Documento deletado com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
