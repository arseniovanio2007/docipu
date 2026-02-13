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
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      )
    }

    // 🔐 Apenas ADMIN
    if (auth.user.role !== Role.ADMIN) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const [
      totalUsers,
      usersByRole,
      totalStudents,
      totalTeachers,
      totalDocuments,
      documentsByStatus,
      totalMessages,
      totalReports,
      totalSendings
    ] = await Promise.all([
      // Usuários
      prisma.user.count(),

      prisma.user.groupBy({
        by: ['role'],
        _count: { role: true }
      }),

      // Alunos e professores
      prisma.student.count(),
      prisma.user.count(),

      // Documentos
      prisma.document.count(),

      prisma.document.groupBy({
        by: ['status'],
        _count: { status: true }
      }),

      // Mensagens
      prisma.message.count(),

      // Relatórios
      prisma.report.count(),

      // Envios de documentos
      prisma.documentSending.count()
    ])

    return NextResponse.json({
      users: {
        total: totalUsers,
        byRole: usersByRole.reduce<Record<Role, number>>(
          (
            acc: Record<Role, number>,
            item: { role: Role; _count: { role: number } }
          ) => {
            acc[item.role] = item._count.role
            return acc
          },
          {} as Record<Role, number>
        )
      },
      students: totalStudents,
      teachers: totalTeachers,
      documents: {
        total: totalDocuments,
        byStatus: documentsByStatus.reduce<Record<DocumentStatus, number>>(
          (
            acc: Record<DocumentStatus, number>,
            item: { status: DocumentStatus; _count: { status: number } }
          ) => {
            acc[item.status] = item._count.status
            return acc
          },
          {} as Record<DocumentStatus, number>
        )
      },
      messages: {
        total: totalMessages
      },
      reports: {
        total: totalReports
      },
      documentSendings: {
        total: totalSendings
      }
    })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
