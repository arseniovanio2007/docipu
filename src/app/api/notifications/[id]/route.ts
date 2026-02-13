export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { handleError } from '@/lib/util'

// ==========================
// PATCH /notifications/:id → marcar como lida
// ==========================
export async function PATCH(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const notification = await prisma.notification.update({
      where: { id: params.id },
      data: { read: true },
    })
    return NextResponse.json(notification)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// ==========================
// DELETE /notifications/:id → deletar notificação
// ==========================
export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    await prisma.notification.delete({ where: { id: params.id } })
    return NextResponse.json({ message: 'Notificação deletada com sucesso' })
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
