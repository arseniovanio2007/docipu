export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { Role, DocumentStatus } from '@/generated/prisma/enums'

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)

    if ('error' in auth) {
      return NextResponse.json({ error: auth.error }, { status: auth.status })
    }

    // 🔐 Apenas Secretária Pedagógica
    if (auth.user.role !== Role.PEDAGOGIC_SECRETARY) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
    }

    const [
      totalStudents,
      pendingDocuments,
      approvedDocuments,
      totalMessages
    ] = await Promise.all([
      // Total de alunos
      prisma.student.count(),

      // Documentos pendentes
      prisma.document.count({
        where: { status: DocumentStatus.PENDING }
      }),

      // Documentos aprovados
      prisma.document.count({
        where: { status: DocumentStatus.APPROVED }
      }),

      // Mensagens de conversas que a secretária participa
      prisma.message.count({
        where: {
          conversation: {
            participants: {
              some: { userId: auth.user.id }
            }
          }
        }
      })
    ])

    return NextResponse.json({
      students: totalStudents,
      documents: {
        pending: pendingDocuments,
        approved: approvedDocuments
      },
      messages: {
        total: totalMessages
      }
    })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
