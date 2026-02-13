export const runtime = 'nodejs'
import { NextRequest } from 'next/server'
import { chatEmitter } from '@/lib/chat-events'
import { getCurrentUser } from '@/lib/auth'

export async function GET(request: NextRequest) {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    // Auth check using NextAuth session
    const user = await getCurrentUser() as any

    if (!user) {
        console.error('SSE Auth failed: No user found for token')
        return new Response('Unauthorized', { status: 401 })
    }

    const stream = new ReadableStream({
        start(controller) {
            const encoder = new TextEncoder()

            const onNewMessage = (data: any) => {
                // Somente enviar se o usuário for um participante
                if (data.participantIds && !data.participantIds.includes(user.id)) return

                try {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'message', ...data })}\n\n`))
                } catch (e) {
                    console.error('SSE Stream error:', e)
                }
            }

            const onNotification = (data: any) => {
                // Somente enviar para o destinatário correto
                if (data.userId !== user.id) return

                try {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'notification', ...data })}\n\n`))
                } catch (e) {
                    console.error('SSE Stream error (notification):', e)
                }
            }

            const onDeleteMessage = (data: any) => {
                if (data.participantIds && !data.participantIds.includes(user.id)) return
                try {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ type: 'delete_message', ...data })}\n\n`))
                } catch (e) {
                    console.error('SSE Stream error (delete):', e)
                }
            }

            chatEmitter.on('new_message', onNewMessage)
            chatEmitter.on('notification', onNotification)
            chatEmitter.on('delete_message', onDeleteMessage)

            // Keep connection alive with a heartbeat every 30 seconds
            const heartbeat = setInterval(() => {
                try {
                    controller.enqueue(encoder.encode(': heartbeat\n\n'))
                } catch (e) {
                    chatEmitter.off('new_message', onNewMessage)
                    chatEmitter.off('notification', onNotification)
                    chatEmitter.off('delete_message', onDeleteMessage)
                    clearInterval(heartbeat)
                }
            }, 30000)

            request.signal.addEventListener('abort', () => {
                chatEmitter.off('new_message', onNewMessage)
                chatEmitter.off('notification', onNotification)
                chatEmitter.off('delete_message', onDeleteMessage)
                clearInterval(heartbeat)
                controller.close()
            })
        },
    })

    return new Response(stream, {
        headers: {
            'Content-Type': 'text/event-stream',
            'Cache-Control': 'no-cache, no-transform',
            'Connection': 'keep-alive',
        },
    })
}
