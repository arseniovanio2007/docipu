'use client'

import { useState, useEffect } from 'react'
import { Bell, Check, Trash2, ExternalLink } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
    SheetDescription
} from '@/components/ui/sheet'
import { useAuth } from '@/context/AuthContext'
import Link from 'next/link'

interface Notification {
    id: string
    title: string
    content: string
    read: boolean
    link: string | null
    createdAt: string
}

export function NotificationBell() {
    const [notifications, setNotifications] = useState<Notification[]>([])
    const [unreadCount, setUnreadCount] = useState(0)
    const { isAuthenticated } = useAuth()

    useEffect(() => {
        if (!isAuthenticated) return

        fetchNotifications()

        // SSE Real-time - NextAuth handles session cookies automatically
        const eventSource = new EventSource('/api/chat/stream')

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data)
            if (data.type === 'notification') {
                setNotifications(prev => [data.notification, ...prev].slice(0, 50))

                if ("Notification" in window && Notification.permission === "granted") {
                    new Notification(data.notification.title, { body: data.notification.content })
                }
            }
        }

        return () => eventSource.close()
    }, [isAuthenticated])

    useEffect(() => {
        setUnreadCount(notifications.filter(n => !n.read).length)
    }, [notifications])

    async function fetchNotifications() {
        try {
            const res = await fetch('/api/notifications')
            if (res.ok) {
                const data = await res.json()
                setNotifications(data)
            }
        } catch (e) {
            console.error('Erro ao buscar notificações:', e)
        }
    }

    async function markAsRead(id?: string) {
        try {
            await fetch('/api/notifications', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ id })
            })

            if (id) {
                setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n))
            } else {
                setNotifications(prev => prev.map(n => ({ ...n, read: true })))
            }
        } catch (e) {
            console.error('Erro ao marcar como lida:', e)
        }
    }

    return (
        <Sheet>
            <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="relative">
                    <Bell className="h-5 w-5" />
                    {unreadCount > 0 && (
                        <Badge className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 p-0 text-[10px] text-white">
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                    )}
                </Button>
            </SheetTrigger>
            <SheetContent className="w-[400px] sm:w-[540px]">
                <SheetHeader className="flex flex-row items-center justify-between pb-4 border-b">
                    <div>
                        <SheetTitle className="text-xl">Notificações</SheetTitle>
                        <SheetDescription>Fique por dentro das últimas atualizações.</SheetDescription>
                    </div>
                    {unreadCount > 0 && (
                        <Button variant="ghost" size="sm" onClick={() => markAsRead()} className="text-xs">
                            Marcar todas como lidas
                        </Button>
                    )}
                </SheetHeader>
                <div className="mt-4 flex flex-col gap-4 overflow-y-auto max-h-[calc(100vh-120px)] pr-2">
                    {notifications.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground opacity-50">
                            <Bell className="h-12 w-12 mb-4" />
                            <p>Nenhuma notificação por aqui.</p>
                        </div>
                    ) : (
                        notifications.map((notif) => (
                            <div
                                key={notif.id}
                                className={`group relative p-4 rounded-xl border transition-all hover:shadow-md ${notif.read ? 'bg-background' : 'bg-primary/5 border-primary/20'}`}
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <h4 className={`font-bold text-sm ${notif.read ? 'text-foreground' : 'text-primary'}`}>{notif.title}</h4>
                                    <span className="text-[10px] text-muted-foreground">
                                        {new Date(notif.createdAt).toLocaleDateString([], { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                                    </span>
                                </div>
                                <p className="text-xs text-muted-foreground leading-relaxed pr-6">{notif.content}</p>

                                <div className="flex items-center gap-2 mt-3">
                                    {notif.link && (
                                        <Link href={notif.link} className="inline-flex">
                                            <Button variant="outline" size="sm" className="h-7 text-[10px] gap-1" onClick={() => markAsRead(notif.id)}>
                                                <ExternalLink className="h-3 w-3" /> Ver detalhes
                                            </Button>
                                        </Link>
                                    )}
                                    {!notif.read && (
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-7 text-[10px] gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => markAsRead(notif.id)}
                                        >
                                            <Check className="h-3 w-3" /> Lida
                                        </Button>
                                    )}
                                </div>

                                {!notif.read && (
                                    <span className="absolute top-4 right-4 h-2 w-2 bg-primary rounded-full" />
                                )}
                            </div>
                        ))
                    )}
                </div>
            </SheetContent>
        </Sheet>
    )
}
