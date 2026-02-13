export const runtime = 'nodejs'
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { authenticateRequest } from '@/lib/server-util'
import { handleError } from '@/lib/util'
import { z } from 'zod'
import { chatEmitter } from '@/lib/chat-events'

// =======================
// QUERY
// =======================
const querySchema = z.object({
  conversationId: z.string().optional(),
  participantId: z.string().optional(),
  users: z.string().optional(), // "true" to list chatable users
})

// =======================
// GET /api/messages
// =======================
export async function GET(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const validation = querySchema.safeParse(Object.fromEntries(url.searchParams))

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Query inválida', details: validation.error.issues },
        { status: 400 }
      )
    }

    const { conversationId, participantId, users } = validation.data

    // --------------------
    // Listar usuários administrativos para novo chat
    // --------------------
    if (users === 'true') {
      const adminUsers = await prisma.user.findMany({
        where: {
          id: { not: auth.user.id },
          role: { in: ['ADMIN', 'DIRECTOR', 'PEDAGOGIC_SECRETARY', 'GENERAL_SECRETARY'] },
          active: true
        },
        select: { id: true, name: true, role: true, avatar: true }
      })
      return NextResponse.json(adminUsers)
    }

    // --------------------
    // Mensagens de uma conversa
    // --------------------
    if (conversationId) {
      const conversation = await prisma.conversation.findFirst({
        where: {
          id: conversationId,
          participantIds: { has: auth.user.id },
        },
      })

      if (!conversation) {
        return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
      }

      const messages = await prisma.message.findMany({
        where: { conversationId },
        include: { sender: true },
        orderBy: { createdAt: 'asc' },
      })

      return NextResponse.json(messages)
    }

    // --------------------
    // Conversas do usuário (Default se não houver ID específico)
    // --------------------
    const targetUserId = participantId || auth.user.id

    const conversations = await prisma.conversation.findMany({
      where: { participantIds: { has: targetUserId } },
      include: {
        participants: {
          include: { user: true }
        },
        messages: {
          take: 1,
          orderBy: { createdAt: 'desc' },
          include: { sender: true },
        },
      },
      orderBy: { lastMessageAt: 'desc' },
    })

    return NextResponse.json(conversations)
  } catch (error) {
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// POST /api/messages
// =======================
export async function POST(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const schema = z.object({
      conversationId: z.string().optional(),
      recipientId: z.string().optional(), // For starting new conversations
      content: z.string().min(1),
      attachments: z.array(
        z.object({
          url: z.string(),
          name: z.string(),
          type: z.string(),
          size: z.number().optional(),
        })
      ).optional(),
    })

    const body = await request.json()
    const validation = schema.safeParse(body)

    if (!validation.success) {
      return NextResponse.json(
        { error: 'Dados inválidos', details: validation.error.issues },
        { status: 400 }
      )
    }

    let targetConversationId = validation.data.conversationId

    // 🔐 Se for uma nova conversa privada
    if (!targetConversationId && validation.data.recipientId) {
      // Verificar se já existe conversa privada entre os dois
      const existingConv = await prisma.conversation.findFirst({
        where: {
          type: 'PRIVATE',
          participantIds: { hasEvery: [auth.user.id, validation.data.recipientId] }
        }
      })

      if (existingConv) {
        targetConversationId = existingConv.id
      } else {
        // Criar nova conversa e participantes
        const newConv = await prisma.conversation.create({
          data: {
            type: 'PRIVATE',
            participantIds: [auth.user.id, validation.data.recipientId],
            participants: {
              create: [
                { userId: auth.user.id },
                { userId: validation.data.recipientId }
              ]
            }
          }
        })
        targetConversationId = newConv.id
      }
    }

    if (!targetConversationId) {
      return NextResponse.json({ error: 'conversationId ou recipientId é necessário' }, { status: 400 })
    }

    // 🔐 Verificar acesso
    const conversation = await prisma.conversation.findFirst({
      where: {
        id: targetConversationId,
        participantIds: { has: auth.user.id },
      },
    })

    if (!conversation) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
    }

    const message = await prisma.message.create({
      data: {
        conversationId: targetConversationId,
        senderId: auth.user.id,
        content: validation.data.content,
        attachments: validation.data.attachments as any,
      },
      include: { sender: true }
    })

    await prisma.conversation.update({
      where: { id: targetConversationId },
      data: { lastMessageAt: new Date() },
    })

    // 🔔 Criar notificações para os participantes
    const otherParticipants = await prisma.conversationParticipant.findMany({
      where: {
        conversationId: targetConversationId,
        userId: { not: auth.user.id }
      },
      include: { user: true }
    })

    await Promise.all(otherParticipants.map(async (p) => {
      const notif = await prisma.notification.create({
        data: {
          userId: p.userId,
          title: `Nova mensagem de ${auth.user.name}`,
          content: validation.data.content.substring(0, 100),
          type: 'INFO',
          link: `/chat`, // Opcional: `/chat?id=${targetConversationId}`
          metadata: { conversationId: targetConversationId, messageId: message.id }
        }
      })

      // 📡 Emitir evento de notificação em tempo real
      chatEmitter.emit('notification', {
        userId: p.userId,
        notification: notif
      })
    }))

    // 📡 Emitir evento para real-time (mensagem)
    chatEmitter.emit('new_message', {
      conversationId: targetConversationId,
      senderId: auth.user.id,
      messageId: message.id,
      participantIds: (await prisma.conversationParticipant.findMany({
        where: { conversationId: targetConversationId },
        select: { userId: true }
      })).map(p => p.userId)
    })

    return NextResponse.json(message, { status: 201 })
  } catch (error) {
    console.error('Chat error:', error)
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}

// =======================
// DELETE /api/chat
// =======================
export async function DELETE(request: NextRequest) {
  try {
    const auth = await authenticateRequest(request)
    if ('error' in auth)
      return NextResponse.json({ error: auth.error }, { status: auth.status })

    const url = new URL(request.url)
    const messageId = url.searchParams.get('messageId')

    if (!messageId) {
      return NextResponse.json({ error: 'messageId é obrigatório' }, { status: 400 })
    }

    const message = await prisma.message.findUnique({
      where: { id: messageId },
      include: { conversation: true }
    })

    if (!message) {
      return NextResponse.json({ error: 'Mensagem não encontrada' }, { status: 404 })
    }

    // 🔐 Somente o remetente pode deletar sua própria mensagem
    if (message.senderId !== auth.user.id) {
      return NextResponse.json({ error: 'Acesso negado' }, { status: 403 })
    }

    await prisma.message.delete({
      where: { id: messageId }
    })

    // 📡 Emitir evento para real-time (deleção)
    chatEmitter.emit('delete_message', {
      messageId,
      conversationId: message.conversationId,
      participantIds: message.conversation.participantIds
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Delete message error:', error)
    const { error: msg, status } = handleError(error)
    return NextResponse.json({ error: msg }, { status })
  }
}
