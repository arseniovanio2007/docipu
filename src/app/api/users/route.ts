export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { Role } from '@/generated/prisma/enums'
import bcrypt from 'bcrypt'
import path from 'path'
import fs from 'fs'


// GET continua igual
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const role = url.searchParams.get('role') as Role | null
    const email = url.searchParams.get('email')

    const users = await prisma.user.findMany({
      where: {
        ...(role && { role }),
        ...(email && { email: { contains: email, mode: 'insensitive' } }),
      },
      select: {
        id: true, email: true, name: true, role: true,
        department: true, avatar: true, phone: true, active: true,
        createdAt: true, updatedAt: true, lastLoginAt: true
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(users)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// POST adaptado para FormData (upload de avatar)
export async function POST(request: NextRequest) {
  try {
    // Autenticação e Autorização (Apenas ADMIN)
    const auth = await authorizeRequest(request, [Role.ADMIN])
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    // Recebe o FormData do frontend
    const formData = await request.formData()

    const name = formData.get('name')?.toString()
    const email = formData.get('email')?.toString()
    const password = formData.get('password')?.toString()
    const role = formData.get('role')?.toString() as Role
    const department = formData.get('department')?.toString()
    const phone = formData.get('phone')?.toString()
    const avatarFile = formData.get('avatar') as File | null

    // Valida campos obrigatórios
    if (!name || !email || !password || !role)
      return NextResponse.json({ error: 'Campos obrigatórios faltando' }, { status: 400 })

    // Hashear senha
    const hashedPassword = await bcrypt.hash(password, 10)

    // Aqui você pode salvar o arquivo localmente ou no S3
    let avatarUrl: string | undefined
    if (avatarFile) {
      // Exemplo: salvar no /public/uploads
      const arrayBuffer = await avatarFile.arrayBuffer()
      const buffer = Buffer.from(arrayBuffer)
      const fileName = `${Date.now()}-${avatarFile.name}`
      const filePath = path.join(process.cwd(), 'public', 'uploads', fileName)
      fs.writeFileSync(filePath, buffer)
      avatarUrl = `/uploads/${fileName}`
    }

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        department: department || undefined,
        phone: phone || undefined,
        avatar: avatarUrl,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        department: true,
        phone: true,
        avatar: true,
      },
    })

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    })

    return NextResponse.json(user, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
