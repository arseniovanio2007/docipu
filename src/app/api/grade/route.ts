export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { GradeStatus, Role } from '@/generated/prisma/enums'
import fs from 'fs'
import path from 'path'

// GET - listar pautas com filtros
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const subject = url.searchParams.get('subject') || undefined
    const year = url.searchParams.get('year') ? Number(url.searchParams.get('year')) : undefined
    const classId = url.searchParams.get('classId') || undefined
    const course = url.searchParams.get('course') || undefined

    const grades = await prisma.grade.findMany({
      where: {
        ...(subject && { subject: { contains: subject, mode: 'insensitive' } }),
        ...(year && { year }),
        ...(classId && { classId }),
        ...(course && {
          class: { course: { is: { name: { equals: course, mode: 'insensitive' } } } }
        })
      },
      include: {
        class: true,
        createdBy: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(grades)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// POST - criar pauta
export async function POST(request: NextRequest) {
  try {
    const auth = await authorizeRequest(request, [
      Role.ADMIN,
      Role.PEDAGOGIC_SECRETARY,
      Role.DIRECTOR,
      Role.GENERAL_SECRETARY
    ])
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const formData = await request.formData()
    const subject = formData.get('subject')?.toString()
    const classId = formData.get('classId')?.toString()
    const period = formData.get('period')?.toString()
    const yearStr = formData.get('year')?.toString()
    const statusStr = formData.get('status')?.toString()
    const observations = formData.get('observations')?.toString()
    const file = formData.get('file') as File | null

    console.log('DEBUG: Received Grade POST', { subject, classId, period, yearStr, statusStr })

    if (!subject || !classId || !period || !yearStr || !statusStr) {
      console.log('DEBUG: Missing required fields')
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })
    }

    const year = Number(yearStr)
    if (isNaN(year)) {
      console.log('DEBUG: Invalid year', yearStr)
      return NextResponse.json({ error: 'Ano inválido' }, { status: 400 })
    }

    if (!Object.values(GradeStatus).includes(statusStr as GradeStatus)) {
      console.log('DEBUG: Invalid status', statusStr, 'Allowed:', Object.values(GradeStatus))
      return NextResponse.json({ error: 'Status inválido' }, { status: 400 })
    }
    const status = statusStr as GradeStatus

    // Verifica se a turma existe
    const existingClass = await prisma.classRoom.findUnique({ where: { id: classId } })
    if (!existingClass) {
      console.log('DEBUG: Class not found', classId)
      return NextResponse.json({ error: 'Turma não encontrada' }, { status: 400 })
    }

    // Upload de arquivo
    let fileUrl: string | undefined
    if (file) {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads')
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true })
      }

      const buffer = Buffer.from(await file.arrayBuffer())
      const fileName = `${Date.now()}-${file.name.replace(/\s/g, '_')}` // sanitize filename
      const filePath = path.join(uploadDir, fileName)
      fs.writeFileSync(filePath, buffer)
      fileUrl = `/uploads/${fileName}`
    }

    const newGrade = await prisma.grade.create({
      data: {
        subject,
        classId,
        period,
        year,
        status,
        observations: observations || undefined,
        fileUrl,
        createdById: auth.user.id,
      },
      include: {
        class: true,
        createdBy: { select: { id: true, name: true } },
      },
    })

    return NextResponse.json(newGrade, { status: 201 })
  } catch (error) {
    console.error('Error creating grade:', error)
    // Return more specific error if available
    const msg = error instanceof Error ? error.message : 'Erro ao criar pauta'
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}

