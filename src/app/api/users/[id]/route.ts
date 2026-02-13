export const runtime = 'nodejs'

import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Role } from '@/generated/prisma/enums'
import bcrypt from 'bcrypt'
import fs from 'fs'
import path from 'path'

const userPatchSchema = z.object({
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
  name: z.string().min(3).optional(),
  role: z.nativeEnum(Role).optional(),
  department: z.string().optional(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
  active: z.boolean().optional(),
}).partial()

// ==================== GET ====================
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 })

    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    // Opcional: Permitir apenas Admin ou o próprio usuário ver detalhes completos?
    // Por enquanto, deixamos autenticado ver (padrão) mas poderia ser restrito.
    // Vamos restringir apenas DELETE/PATCH por hora conforme plano.

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        avatar: true,
        phone: true,
        active: true,
        lastLoginAt: true, // ✅ incluir último login
        createdAt: true,
        updatedAt: true,
      },
    })

    if (!user) return NextResponse.json({ error: 'Usuário não encontrado' }, { status: 404 })
    return NextResponse.json(user)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==================== PATCH ====================
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 })

    const auth = await authenticateRequest(request)
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    // Validação de permissão: ADMIN ou Próprio Usuário
    const isAdmin = auth.user.role === Role.ADMIN
    const isSelf = auth.user.id === id

    if (!isAdmin && !isSelf) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
    }

    const formData = await request.formData()
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const data: Record<string, any> = Object.fromEntries(formData.entries())

    // 🔐 Segurança: Impedir que usuário comum mude seu próprio cargo ou departamento ou flag active
    if (!isAdmin) {
      delete data.role
      delete data.department
      delete data.active
    }

    // Upload de avatar
    if (formData.get('avatar')) {
      const avatarFile = formData.get('avatar') as File
      const buffer = Buffer.from(await avatarFile.arrayBuffer())
      const fileName = `${Date.now()}-${avatarFile.name}`
      const filePath = path.join(process.cwd(), 'public', 'uploads', fileName)
      fs.writeFileSync(filePath, buffer)
      data.avatar = `/uploads/${fileName}`
    }

    // Hash da senha se for passada
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10)
    }

    const validation = userPatchSchema.safeParse(data)
    if (!validation.success) {
      return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: validation.data,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        department: true,
        avatar: true,
        phone: true,
        active: true,
        lastLoginAt: true,
        updatedAt: true,
      },
    })

    return NextResponse.json(updatedUser)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==================== DELETE ====================
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    if (!id) return NextResponse.json({ error: 'ID do usuário é obrigatório' }, { status: 400 })

    const auth = await authorizeRequest(request, [Role.ADMIN])
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    await prisma.user.delete({ where: { id } })
    return NextResponse.json({ message: 'Usuário deletado com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
