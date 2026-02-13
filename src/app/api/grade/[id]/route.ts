export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { GradeStatus, Role } from '@/generated/prisma/enums'
import { Prisma } from '@/generated/prisma/client'
import fs from 'fs'
import path from 'path'

// GET por ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const auth = await authorizeRequest(request, Object.values(Role))
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const grade = await prisma.grade.findUnique({
      where: { id },
      include: { class: true, createdBy: { select: { id: true, name: true } } },
    })

    if (!grade)
      return NextResponse.json({ error: 'Pauta não encontrada' }, { status: 404 })

    return NextResponse.json(grade)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// PATCH - atualizar pauta
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const auth = await authorizeRequest(request, [
      Role.ADMIN,
      Role.PEDAGOGIC_SECRETARY,
      Role.DIRECTOR,
      Role.GENERAL_SECRETARY
    ])
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const existingGrade = await prisma.grade.findUnique({ where: { id } })
    if (!existingGrade) return NextResponse.json({ error: 'Pauta não encontrada' }, { status: 404 })

    const formData = await request.formData()
    // Type as 'any' or Prisma.GradeUpdateInput to avoid mismatch with query result types
    const data: Prisma.GradeUpdateInput = {}

    const subject = formData.get('subject')?.toString()
    const period = formData.get('period')?.toString()
    const yearStr = formData.get('year')?.toString()
    const statusStr = formData.get('status')?.toString()
    const observations = formData.get('observations')?.toString()
    const file = formData.get('file') as File | null

    if (subject) data.subject = subject
    if (period) data.period = period
    if (yearStr) {
      const year = Number(yearStr)
      if (isNaN(year)) return NextResponse.json({ error: 'Ano inválido' }, { status: 400 })
      data.year = year
    }
    if (statusStr && Object.values(GradeStatus).includes(statusStr as GradeStatus)) {
      data.status = statusStr as GradeStatus
    }
    if (observations) data.observations = observations

    if (file) {
      if (existingGrade.fileUrl) {
        const oldPath = path.join(process.cwd(), 'public', existingGrade.fileUrl)
        if (fs.existsSync(oldPath)) {
          try { fs.unlinkSync(oldPath) } catch (e) {
            console.error("Failed to delete old file", e)
          }
        }
      }
      const buffer = Buffer.from(await file.arrayBuffer())
      const fileName = `${Date.now()}-${file.name}`
      const filePath = path.join(process.cwd(), 'public', 'uploads', fileName)
      fs.writeFileSync(filePath, buffer)
      data.fileUrl = `/uploads/${fileName}`
    }

    const updatedGrade = await prisma.grade.update({
      where: { id },
      data,
      include: { class: true, createdBy: { select: { id: true, name: true } } },
    })

    return NextResponse.json(updatedGrade)
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Erro ao atualizar pauta' }, { status: 500 })
  }
}

// DELETE - remover pauta
export async function DELETE(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const auth = await authorizeRequest(request, [Role.ADMIN, Role.DIRECTOR])
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const existingGrade = await prisma.grade.findUnique({ where: { id } })
    if (!existingGrade) return NextResponse.json({ error: 'Pauta não encontrada' }, { status: 404 })

    if (existingGrade.fileUrl) {
      const oldPath = path.join(process.cwd(), 'public', existingGrade.fileUrl)
      if (fs.existsSync(oldPath)) {
        try { fs.unlinkSync(oldPath) } catch (e) { console.error("Failed to delete file", e) }
      }
    }

    await prisma.grade.delete({ where: { id } })

    return NextResponse.json({ message: 'Pauta deletada com sucesso', id })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: 'Erro ao deletar pauta' }, { status: 500 })
  }
}
