import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest, authorizeRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { Role } from '@/generated/prisma/enums'

// GET /api/courses
export async function GET() {
  try {
    const courses = await prisma.course.findMany({ orderBy: { name: 'asc' } })
    return NextResponse.json(courses)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// POST /api/courses
export async function POST(request: NextRequest) {
  try {
    const auth = await authorizeRequest(request, [Role.ADMIN, Role.PEDAGOGIC_SECRETARY])
    if ('error' in auth) return NextResponse.json({ error: auth.error }, { status: auth.status })

    const schema = z.object({
      name: z.string().min(1),
      description: z.string().optional(),
    })
    const body = await request.json()
    const validation = schema.safeParse(body)
    if (!validation.success) return NextResponse.json({ error: 'Dados inválidos', details: validation.error.issues }, { status: 400 })

    const course = await prisma.course.create({ data: validation.data })
    return NextResponse.json(course, { status: 201 })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
