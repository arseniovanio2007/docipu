export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { DocumentCategory, DocumentStatus, Priority } from '@/generated/prisma/enums'
import { chatEmitter } from '@/lib/chat-events'
import { Prisma } from '@/generated/prisma/client'
import { randomUUID } from 'crypto'
import fs from 'fs'
import path from 'path'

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
// Query validation (GET)
// ==========================
const querySchema = z.object({
  category: z.nativeEnum(DocumentCategory).optional(),
  status: z.nativeEnum(DocumentStatus).optional(),
  priority: z.nativeEnum(Priority).optional(),
  studentId: z.string().optional(),
  senderId: z.string().optional(),
  search: z.string().optional(),
  createdFrom: z.string().optional(),
  createdTo: z.string().optional(),
  updatedFrom: z.string().optional(),
  updatedTo: z.string().optional(),
})

// ==========================
// Body validation (POST)
// ==========================
const documentSchema = z.object({
  title: z.string().min(3),
  subject: z.string().min(3),
  category: z.nativeEnum(DocumentCategory),
  priority: z.nativeEnum(Priority),
  studentId: z.string().optional(),
  content: z.string().optional(),
  fileUrl: z.string().url().optional(),
})

// ==========================
// GET /documents
// ==========================
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const rawQuery = Object.fromEntries(url.searchParams)
    const validation = querySchema.safeParse(rawQuery)

    if (!validation.success)
      return NextResponse.json(
        { error: 'Query inválida', details: validation.error.issues },
        { status: 400 }
      )
    const {
      category,
      status,
      priority,
      studentId,
      senderId,
      search,
      createdFrom,
      createdTo,
      updatedFrom,
      updatedTo,
    } = validation.data

    const where: Prisma.DocumentWhereInput = {
      ...(category && { category }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(studentId && { studentId }),
      ...(senderId && { senderId }),
      createdAt: dateFilter(createdFrom, createdTo),
      updatedAt: dateFilter(updatedFrom, updatedTo),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { subject: { contains: search, mode: 'insensitive' } },
          { content: { contains: search, mode: 'insensitive' } },
        ],
      }),
    }

    const documents = await prisma.document.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: { sender: true, student: true },
    })

    return NextResponse.json(documents)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// POST /documents
// ==========================
// ==========================
// POST /documents
// ==========================
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const formData = await request.formData()

    // Extract fields
    const title = formData.get('title')?.toString()
    const subject = formData.get('subject')?.toString()
    const category = formData.get('category')?.toString() as DocumentCategory
    const priority = formData.get('priority')?.toString() as Priority
    const studentId = formData.get('studentId')?.toString() || undefined
    const content = formData.get('content')?.toString() || undefined
    const file = formData.get('file') as File | null

    // Validate enum fields manually since they come as strings
    if (!title || !subject || !category || !priority) {
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    if (!Object.values(DocumentCategory).includes(category)) {
      return NextResponse.json({ error: 'Categoria inválida' }, { status: 400 })
    }
    if (!Object.values(Priority).includes(priority)) {
      return NextResponse.json({ error: 'Prioridade inválida' }, { status: 400 })
    }

    // Handle File Upload
    let fileUrl: string | undefined
    if (file) {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }

      const buffer = Buffer.from(await file.arrayBuffer())
      const fileName = `${Date.now()}-${file.name.replace(/\s/g, '_')}` // sanitize
      const filePath = path.join(uploadDir, fileName)
      fs.writeFileSync(filePath, buffer)
      fileUrl = `/uploads/${fileName}`
    }

    const docNumber = `DOC-${randomUUID()}`

    const document = await prisma.document.create({
      data: {
        title,
        subject,
        category,
        priority,
        studentId,
        content,
        fileUrl,
        senderId: auth.user.id,
        status: DocumentStatus.PENDING,
        docNumber,
      },
      include: { sender: true, student: true },
    })

    // 🔔 Notificar administradores sobre o novo documento
    const admins = await prisma.user.findMany({
      where: {
        role: { in: ['ADMIN', 'DIRECTOR', 'PEDAGOGIC_SECRETARY', 'GENERAL_SECRETARY'] },
        id: { not: auth.user.id }, // Não notificar a si mesmo
        active: true
      }
    })

    // Import chatEmitter at the top: import { chatEmitter } from '@/lib/chat-events'
    // Actually, I'll add the import in a separate replace call if needed, but I'll try to include it here if possible.
    // Since this is replace_file_content, I'll do it in a multi_replace_file_content call to be cleaner.

    await Promise.all(admins.map(async (admin) => {
      const notif = await prisma.notification.create({
        data: {
          userId: admin.id,
          title: 'Novo Documento Arquivado',
          content: `${auth.user.name} arquivou "${title}"`,
          type: 'SUCCESS',
          link: `/documents/${document.id}`,
          metadata: { documentId: document.id }
        }
      })

      // 📡 Emitir evento de notificação em tempo real
      chatEmitter.emit('notification', {
        userId: admin.id,
        notification: notif
      })
    }))

    return NextResponse.json(document, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

export async function name(params: number) {
  params = 10
  console.log(params)
}

const biblioteca = {

}

console.log(biblioteca)