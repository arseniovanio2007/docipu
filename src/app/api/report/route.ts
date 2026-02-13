export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Prisma } from '@/generated/prisma/client'

const reportTypeEnum = z.enum([
  'studentsByClass',
  'classesCapacity',
  'enrollmentsByYear',
  'documentsByStatus',
  'documentSendingsByStatus',
  'messagesByConversation',
])

export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const reports = await prisma.report.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        createdBy: {
          select: { id: true, name: true, role: true }
        }
      },
    })

    return NextResponse.json(reports)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const body = await request.json()
    const schema = z.object({
      type: reportTypeEnum,
      year: z.number().int().optional(),
      classId: z.string().optional(),
      studentId: z.string().optional(),
    })

    const validation = schema.safeParse(body)
    if (!validation.success)
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const { type, year, classId, studentId } = validation.data

    // ------------------- GERAR RELATÓRIO -------------------
    let data: Prisma.InputJsonValue = []

    switch (type) {
      case 'studentsByClass': {
        const classes = await prisma.classRoom.findMany({
          where: year ? { year } : undefined,
          include: {
            enrollments: {
              include: {
                student: {
                  select: { id: true, fullName: true, registration: true, processNumber: true }
                }
              }
            }
          },
        })
        data = classes.map(cls => ({
          id: cls.id,
          name: cls.name,
          grade: cls.grade,
          section: cls.section,
          year: cls.year,
          shift: cls.shift,
          totalStudents: cls.enrollments.length,
          students: cls.enrollments.map(enr => ({
            id: enr.student.id,
            fullName: enr.student.fullName,
            registration: enr.student.registration,
            processNumber: enr.student.processNumber
          })),
        }))
        break
      }

      case 'classesCapacity': {
        const classes = await prisma.classRoom.findMany({
          include: { enrollments: { select: { id: true } } },
        })
        data = classes.map(cls => ({
          id: cls.id,
          name: cls.name,
          grade: cls.grade,
          section: cls.section,
          capacity: cls.capacity,
          totalStudents: cls.enrollments.length,
          usagePercent: cls.capacity
            ? Number(((cls.enrollments.length / cls.capacity) * 100).toFixed(2))
            : null,
          available: Math.max(0, cls.capacity - cls.enrollments.length)
        }))
        break
      }

      case 'enrollmentsByYear': {
        const enrollments = await prisma.enrollment.findMany({
          where: year ? { year } : undefined,
          include: {
            student: { select: { id: true, fullName: true, registration: true } },
            class: { select: { id: true, name: true, grade: true } }
          },
        })
        data = enrollments.map(enr => ({
          id: enr.id,
          year: enr.year,
          status: enr.status,
          student: { id: enr.student.id, fullName: enr.student.fullName, registration: enr.student.registration },
          class: { id: enr.class.id, name: enr.class.name, grade: enr.class.grade },
          enrolledAt: enr.enrolledAt
        }))
        break
      }

      case 'documentsByStatus': {
        const documents = await prisma.document.findMany({
          where: year
            ? {
              createdAt: {
                gte: new Date(`${year}-01-01`),
                lte: new Date(`${year}-12-31`),
              },
            }
            : undefined,
          include: {
            student: { select: { id: true, fullName: true } },
            sender: { select: { name: true } }
          },
        })
        data = documents.map(doc => ({
          id: doc.id,
          title: doc.title,
          category: doc.category,
          status: doc.status,
          sender: doc.sender.name,
          createdAt: doc.createdAt,
          student: doc.student ? { id: doc.student.id, fullName: doc.student.fullName } : null,
        }))
        break
      }

      case 'documentSendingsByStatus': {
        const sendings = await prisma.documentSending.findMany({
          include: { sender: { select: { id: true, name: true } } },
        })
        data = sendings.map(s => ({
          id: s.id,
          type: s.type,
          status: s.status,
          recipient: s.recipient,
          sender: { id: s.sender.id, name: s.sender.name },
          sentAt: s.sentAt
        }))
        break
      }

      case 'messagesByConversation': {
        const conversations = await prisma.conversation.findMany({
          include: {
            messages: {
              include: { sender: { select: { id: true, name: true } } },
              orderBy: { createdAt: 'asc' }
            }
          },
        })
        data = conversations.map(conv => ({
          conversationId: conv.id,
          title: conv.title || 'Privada',
          totalMessages: conv.messages.length,
          messages: conv.messages.map(m => ({
            id: m.id,
            content: m.content,
            sender: { id: m.sender.id, name: m.sender.name },
            createdAt: m.createdAt,
          })),
        }))
        break
      }
    }

    // Criar relatório
    const report = await prisma.report.create({
      data: {
        type,
        year,
        classId,
        studentId,
        createdById: auth.user.id,
        data,
      },
    })

    return NextResponse.json(report, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
