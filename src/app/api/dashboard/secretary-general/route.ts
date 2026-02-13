export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import {
  Role,
  DocumentStatus,
  SendStatus
} from '@/generated/prisma/enums'

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)

    if ('error' in auth) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      )
    }

    // 🔐 Apenas SECRETÁRIA GERAL
    if (auth.user.role !== Role.GENERAL_SECRETARY) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const [
      totalDocuments,
      pendingDocuments,
      approvedDocuments,
      rejectedDocuments,

      totalSendings,
      sentSendings,
      processingSendings,
      deliveredSendings,
      failedSendings,

      totalNotifications,
      unreadNotifications,

      totalReports,
      recentReports
    ] = await Promise.all([
      // Documents
      prisma.document.count(),
      prisma.document.count({
        where: { status: DocumentStatus.PENDING }
      }),
      prisma.document.count({
        where: { status: DocumentStatus.APPROVED }
      }),
      prisma.document.count({
        where: { status: DocumentStatus.REJECTED }
      }),

      // Document Sendings
      prisma.documentSending.count(),
      prisma.documentSending.count({
        where: { status: SendStatus.SENT }
      }),
      prisma.documentSending.count({
        where: { status: SendStatus.PROCESSING }
      }),
      prisma.documentSending.count({
        where: { status: SendStatus.DELIVERED }
      }),
      prisma.documentSending.count({
        where: { status: SendStatus.FAILED }
      }),

      // Notifications
      prisma.notification.count({
        where: { userId: auth.user.id }
      }),
      prisma.notification.count({
        where: {
          userId: auth.user.id,
          read: false
        }
      }),

      // Reports
      prisma.report.count(),
      prisma.report.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          createdBy: {
            select: { id: true, name: true }
          }
        }
      })
    ])

    return NextResponse.json({
      documents: {
        total: totalDocuments,
        pending: pendingDocuments,
        approved: approvedDocuments,
        rejected: rejectedDocuments
      },

      documentSendings: {
        total: totalSendings,
        sent: sentSendings,
        processing: processingSendings,
        delivered: deliveredSendings,
        failed: failedSendings
      },

      notifications: {
        total: totalNotifications,
        unread: unreadNotifications
      },

      reports: {
        total: totalReports,
        recent: recentReports
      }
    })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}