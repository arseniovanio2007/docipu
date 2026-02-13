export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import {
  Role,
  DocumentStatus,
  GradeStatus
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

    // 🔐 Apenas DIRECTOR
    if (auth.user.role !== Role.DIRECTOR) {
      return NextResponse.json(
        { error: 'Acesso negado' },
        { status: 403 }
      )
    }

    const currentYear = new Date().getFullYear()

    const [
      totalStudents,
      activeStudents,

      totalClasses,
      activeClasses,

      pendingDocuments,
      approvedDocuments,
      rejectedDocuments,

      pendingGrades,
      signedGrades,

      totalReports,
      recentReports
    ] = await Promise.all([
      // Students
      prisma.student.count(),
      prisma.student.count({
        where: { active: true }
      }),

      // Classes
      prisma.classRoom.count(),
      prisma.classRoom.count({
        where: { year: currentYear, active: true }
      }),

      // Documents
      prisma.document.count({
        where: { status: DocumentStatus.PENDING }
      }),
      prisma.document.count({
        where: { status: DocumentStatus.APPROVED }
      }),
      prisma.document.count({
        where: { status: DocumentStatus.REJECTED }
      }),

      // Grades (Pautas)
      prisma.grade.count({
        where: { status: GradeStatus.PENDING }
      }),
      prisma.grade.count({
        where: { status: GradeStatus.SIGNED }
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
      students: {
        total: totalStudents,
        active: activeStudents
      },

      classes: {
        total: totalClasses,
        active: activeClasses
      },

      documents: {
        pending: pendingDocuments,
        approved: approvedDocuments,
        rejected: rejectedDocuments
      },

      grades: {
        pending: pendingGrades,
        signed: signedGrades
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
