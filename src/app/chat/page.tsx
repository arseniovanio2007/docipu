'use client'

import { useState, useEffect, useRef } from 'react'
import {
    MessageCircle,
    Send,
    User,
    Search,
    Plus,
    Paperclip,
    X,
    FileText,
    Download,
    ImageIcon,
    ArrowLeft,
    MessageSquare,
    Loader2,
    Trash2
} from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { useAuth } from '@/context/AuthContext'

interface Attachment {
    name: string
    url: string
    type: string
    size: number
}

interface MessageType {
    id: string
    content: string
    senderId: string
    sender: { name: string }
    createdAt: string
    attachments?: Attachment[]
}

interface UserType {
    id: string
    name: string
    role: string
    active: boolean
}

interface ParticipantType {
    user: UserType
}

interface ConversationType {
    id: string
    participants: ParticipantType[]
    lastMessageAt: string
}

export default function ChatPage() {
    const { user: currentUser } = useAuth()
    const [conversations, setConversations] = useState<ConversationType[]>([])
    const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null)
    const [messages, setMessages] = useState<MessageType[]>([])
    const [newMessage, setNewMessage] = useState('')
    const [loading, setLoading] = useState(true)
    const [adminUsers, setAdminUsers] = useState<UserType[]>([])
    const [isSheetOpen, setIsSheetOpen] = useState(false)
    const [uploading, setUploading] = useState(false)
    const [pendingRecipient, setPendingRecipient] = useState<Partial<UserType> | null>(null)
    const [attachedFiles, setAttachedFiles] = useState<Attachment[]>([])
    const [messagesLoading, setMessagesLoading] = useState(false)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const selectedConvIdRef = useRef<string | null>(null)

    useEffect(() => {
        selectedConvIdRef.current = selectedConversationId
    }, [selectedConversationId])

    useEffect(() => {
        const init = async () => {
            await fetchAdminUsers()
            const convs = await fetchConversations()
            if (convs && convs.length > 0 && !selectedConversationId && !pendingRecipient) {
                setSelectedConversationId(convs[0].id)
            }
        }
        init()

        // SSE Real-time - NextAuth will handle cookies automatically in the request
        const eventSource = new EventSource('/api/chat/stream')

        eventSource.onmessage = (event) => {
            const data = JSON.parse(event.data)

            if (data.type === 'delete_message') {
                setMessages(prev => prev.filter(m => m.id !== data.messageId))
                return
            }

            fetchConversations(false)
            if (data.conversationId && data.conversationId === selectedConvIdRef.current) {
                fetchMessages(data.conversationId)
            }
        }

        eventSource.onerror = () => {
            console.error('SSE Error, reconnecting...')
        }

        return () => eventSource.close()
    }, [])

    useEffect(() => {
        if (selectedConversationId) {
            fetchMessages(selectedConversationId)
        }
    }, [selectedConversationId])

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    async function fetchAdminUsers() {
        try {
            const res = await fetch('/api/chat?users=true')
            if (res.ok) {
                const data = await res.json()
                setAdminUsers(data)
            }
        } catch (err) { console.error(err) }
    }

    async function fetchConversations(showLoading = true) {
        if (showLoading) setLoading(true)
        try {
            const res = await fetch('/api/chat')
            if (res.ok) {
                const data = await res.json()
                setConversations(data)
                return data
            }
        } catch (err) {
            console.error(err)
        } finally {
            if (showLoading) setLoading(false)
        }
    }

    async function fetchMessages(conversationId: string) {
        setMessagesLoading(true)
        try {
            const res = await fetch(`/api/chat?conversationId=${conversationId}`)
            if (res.ok) {
                const data = await res.json()
                setMessages(data)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setMessagesLoading(false)
        }
    }

    async function startNewChat(user: Partial<UserType>) {
        setIsSheetOpen(false)
        const existingConv = conversations.find(c =>
            c.participants?.some(p => p.user?.id === user.id)
        )

        if (existingConv) {
            setSelectedConversationId(existingConv.id)
            setPendingRecipient(null)
        } else {
            setPendingRecipient(user)
            setSelectedConversationId(null)
            setMessages([])
        }
    }

    async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return

        setUploading(true)
        const formData = new FormData()
        formData.append('file', file)

        try {
            const res = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
            })
            if (res.ok) {
                const data = await res.json()
                setAttachedFiles(prev => [...prev, data])
            } else {
                const errorData = await res.json()
                alert('Falha ao carregar o arquivo. Por favor, tente novamente.')
            }
        } catch (err) {
            console.error('Erro durante o upload:', err)
            alert('Erro de conexão ao carregar o arquivo.')
        } finally {
            setUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    async function sendMessage(e: React.FormEvent) {
        e.preventDefault()
        if ((!newMessage.trim() && attachedFiles.length === 0) || (!selectedConversationId && !pendingRecipient) || uploading) return

        try {
            const body: any = {
                content: newMessage.trim() || 'Anexo enviado',
                attachments: attachedFiles,
            }

            if (selectedConversationId) {
                body.conversationId = selectedConversationId
            } else if (pendingRecipient) {
                body.recipientId = pendingRecipient.id
            }

            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(body),
            })
            if (res.ok) {
                const msg = await res.json()
                setNewMessage('')
                setAttachedFiles([])
                if (pendingRecipient) {
                    setPendingRecipient(null)
                    setSelectedConversationId(msg.conversationId)
                }
                fetchMessages(msg.conversationId || selectedConversationId)
                fetchConversations(false)
            } else {
                alert('Erro ao enviar a mensagem. Verifique sua conexão.')
            }
        } catch (err) {
            console.error('Erro de rede ao enviar mensagem:', err)
            alert('Erro de conexão ao enviar a mensagem.')
        }
    }

    async function deleteMessage(messageId: string) {
        if (!confirm('Tem certeza que deseja apagar esta mensagem?')) return

        try {
            const res = await fetch(`/api/chat?messageId=${messageId}`, {
                method: 'DELETE',
            })

            if (res.ok) {
                setMessages(prev => prev.filter(m => m.id !== messageId))
            } else {
                alert('Erro ao apagar mensagem.')
            }
        } catch (err) {
            console.error(err)
            alert('Erro de conexão ao apagar mensagem.')
        }
    }

    const removeAttachment = (index: number) => {
        setAttachedFiles(prev => prev.filter((_, i) => i !== index))
    }

    const getConversationName = (conv: ConversationType) => {
        const otherParticipant = conv.participants?.find(p => p.user?.id !== currentUser?.id)
        return otherParticipant?.user?.name || 'Conversa'
    }

    const isImage = (type: string) => type.startsWith('image/')

    const selectedConversation = conversations.find(c => c.id === selectedConversationId)
    const activeHeaderUser = selectedConversation
        ? selectedConversation.participants?.find(p => p.user?.id !== currentUser?.id)?.user
        : pendingRecipient

    if (loading && conversations.length === 0) {
        return (
            <div className="flex h-[calc(100vh-64px)] items-center justify-center bg-background">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        )
    }

    return (
        <div className="flex h-[calc(100vh-64px)] bg-background overflow-hidden relative">
            {/* Sidebar de Conversas */}
            <div className={cn(
                "w-full md:w-80 border-r flex flex-col bg-muted/20 absolute md:relative z-20 transition-all duration-300 h-full",
                (selectedConversationId || pendingRecipient) ? "translate-x-[-100%] md:translate-x-0" : "translate-x-0"
            )}>
                <div className="p-4 border-b flex justify-between items-center bg-background/50 backdrop-blur-sm">
                    <h2 className="font-bold text-lg flex items-center gap-2">
                        <MessageSquare className="h-5 w-5 text-primary" /> Chat
                    </h2>
                    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
                        <SheetTrigger asChild>
                            <Button size="icon" variant="ghost" className="rounded-full">
                                <Plus className="h-5 w-5" />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="left" className="w-80">
                            <SheetHeader>
                                <SheetTitle>Nova Conversa</SheetTitle>
                            </SheetHeader>
                            <div className="mt-4 space-y-2">
                                {adminUsers.map(user => (
                                    <button
                                        key={user.id}
                                        onClick={() => startNewChat(user)}
                                        className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-muted transition-colors text-left"
                                    >
                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                                            {user.name[0].toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-bold text-sm tracking-tight">{user.name}</p>
                                            <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{user.role}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </SheetContent>
                    </Sheet>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {conversations.length === 0 ? (
                        <div className="p-8 text-center text-muted-foreground">
                            <p className="text-sm">Nenhuma conversa iniciada.</p>
                        </div>
                    ) : (
                        conversations.map((conv) => {
                            const isActive = conv.id === selectedConversationId
                            const name = getConversationName(conv)
                            return (
                                <button
                                    key={conv.id}
                                    onClick={() => {
                                        setSelectedConversationId(conv.id)
                                        setPendingRecipient(null)
                                    }}
                                    className={cn(
                                        "w-full p-4 flex items-center gap-3 border-b transition-all hover:bg-white dark:hover:bg-slate-800",
                                        isActive && "bg-white dark:bg-slate-800 shadow-sm border-l-4 border-l-primary"
                                    )}
                                >
                                    <div className="h-12 w-12 rounded-full bg-slate-200 flex items-center justify-center text-sm font-bold shrink-0">
                                        {name[0].toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0 text-left">
                                        <p className="font-bold text-sm truncate">{name}</p>
                                        <p className="text-[10px] text-muted-foreground mt-0.5">
                                            {new Date(conv.lastMessageAt).toLocaleDateString()}
                                        </p>
                                    </div>
                                </button>
                            )
                        })
                    )}
                </div>
            </div>

            {/* Main Area */}
            <div className={cn(
                "flex-1 flex flex-col bg-background/50 backdrop-blur-xl h-full transition-all duration-300",
                (selectedConversationId || pendingRecipient) ? "translate-x-0" : "translate-x-full md:translate-x-0"
            )}>
                {selectedConversationId || pendingRecipient ? (
                    <>
                        {/* Cabeçalho do Chat */}
                        <div className="h-16 border-b flex items-center justify-between px-6 bg-background/50 backdrop-blur-sm sticky top-0 z-10">
                            <div className="flex items-center gap-4">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="md:hidden"
                                    onClick={() => {
                                        setSelectedConversationId(null)
                                        setPendingRecipient(null)
                                    }}
                                >
                                    <ArrowLeft className="h-5 w-5" />
                                </Button>
                                <div className="relative">
                                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center border border-primary/20">
                                        <User className="h-5 w-5 text-primary" />
                                    </div>
                                    <div className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-green-500 border-2 border-background"></div>
                                </div>
                                <div>
                                    <h2 className="font-bold text-sm leading-none flex items-center gap-2">
                                        {activeHeaderUser?.name || 'Carregando...'}
                                    </h2>
                                    <p className="text-[10px] text-muted-foreground mt-1">Online agora</p>
                                </div>
                            </div>
                        </div>

                        {/* Área de Mensagens */}
                        <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-muted/5 relative">
                            {messagesLoading ? (
                                <div className="absolute inset-0 flex items-center justify-center bg-background/20 backdrop-blur-[1px] z-10 transition-opacity">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary opacity-50" />
                                </div>
                            ) : null}

                            {messages.length === 0 && !messagesLoading ? (
                                <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-50">
                                    <MessageCircle className="h-12 w-12 mb-4" />
                                    <p className="text-sm font-medium">Nenhuma mensagem ainda.</p>
                                    <p className="text-xs text-center px-4">Inicie a conversa enviando sua primeira mensagem.</p>
                                </div>
                            ) : (
                                messages.map((msg, i) => {
                                    const isMe = msg.senderId === currentUser?.id
                                    const showAvatar = i === 0 || messages[i - 1].senderId !== msg.senderId
                                    return (
                                        <div
                                            key={msg.id}
                                            className={cn(
                                                "flex w-full animate-in fade-in slide-in-from-bottom-2 duration-300",
                                                isMe ? "justify-end" : "justify-start"
                                            )}
                                        >
                                            <div className={cn(
                                                "flex max-w-[80%] items-end gap-2",
                                                isMe ? "flex-row-reverse" : "flex-row"
                                            )}>
                                                {!isMe && (
                                                    <div className="w-8 shrink-0 flex items-end">
                                                        {showAvatar && (
                                                            <div className="h-8 w-8 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold mb-1">
                                                                {msg.sender?.name?.[0].toUpperCase()}
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                <div className="flex flex-col gap-1 group/msg-bubble relative">
                                                    <div className={cn(
                                                        "rounded-2xl px-4 py-2.5 shadow-sm text-sm break-words relative",
                                                        isMe ? "bg-primary text-primary-foreground rounded-br-none" : "bg-white dark:bg-slate-800 border rounded-bl-none"
                                                    )}>
                                                        {isMe && (
                                                            <button
                                                                onClick={() => deleteMessage(msg.id)}
                                                                className="absolute -left-8 top-1/2 -translate-y-1/2 p-1.5 text-muted-foreground hover:text-destructive opacity-0 group-hover/msg-bubble:opacity-100 transition-opacity"
                                                                title="Apagar mensagem"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5" />
                                                            </button>
                                                        )}
                                                        {msg.content !== 'Anexo enviado' && <p className="leading-relaxed">{msg.content}</p>}
                                                        {msg.attachments && msg.attachments.length > 0 && (
                                                            <div className="mt-2 space-y-2">
                                                                {msg.attachments.map((file, idx) => (
                                                                    <div key={idx} className="rounded-lg overflow-hidden border border-white/10">
                                                                        {isImage(file.type) ? (
                                                                            <a href={file.url} target="_blank" rel="noreferrer" className="block relative group/img">
                                                                                <img src={file.url} alt={file.name} className="max-h-60 w-full object-cover" />
                                                                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity">
                                                                                    <Download className="h-6 w-6 text-white" />
                                                                                </div>
                                                                            </a>
                                                                        ) : (
                                                                            <a href={file.url} target="_blank" rel="noreferrer" className={cn(
                                                                                "flex items-center gap-3 p-2 transition-colors",
                                                                                isMe ? "bg-white/10 hover:bg-white/20" : "bg-muted hover:bg-muted/80"
                                                                            )}>
                                                                                <FileText className="h-4 w-4" />
                                                                                <div className="flex-1 truncate">
                                                                                    <p className="font-bold text-[10px] truncate">{file.name}</p>
                                                                                    <p className="text-[8px] opacity-60">{(file.size / 1024).toFixed(0)} KB</p>
                                                                                </div>
                                                                                <Download className="h-4 w-4" />
                                                                            </a>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <span className={cn("text-[9px] opacity-50 px-1", isMe ? "text-right" : "text-left")}>
                                                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )
                                })
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-4 border-t bg-background/50 backdrop-blur-md">
                            {attachedFiles.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {attachedFiles.map((file, i) => (
                                        <div key={i} className="flex items-center gap-2 bg-primary/10 text-primary py-1 px-3 rounded-full text-[10px] font-bold border border-primary/20 animate-in zoom-in-50">
                                            {isImage(file.type) ? <ImageIcon className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                                            <span className="max-w-[100px] truncate">{file.name}</span>
                                            <button onClick={() => removeAttachment(i)} className="hover:text-destructive transition-colors">
                                                <X className="h-3 w-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                            <form onSubmit={sendMessage} className="flex items-end gap-2 max-w-4xl mx-auto">
                                <input type="file" ref={fileInputRef} onChange={handleFileUpload} className="hidden" />
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="icon"
                                    className={cn("rounded-full shrink-0", uploading && "animate-pulse")}
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                >
                                    <Paperclip className="h-5 w-5" />
                                </Button>
                                <div className="flex-1 relative">
                                    <Input
                                        value={newMessage}
                                        onChange={(e) => setNewMessage(e.target.value)}
                                        placeholder="Escreva sua mensagem..."
                                        className="bg-muted/50 border-none rounded-2xl focus-visible:ring-1 focus-visible:ring-primary h-12 pr-12"
                                    />
                                    <Button
                                        type="submit"
                                        size="icon"
                                        className="absolute right-1.5 top-1.5 h-9 w-9 rounded-xl"
                                        disabled={(!newMessage.trim() && attachedFiles.length === 0) || uploading}
                                    >
                                        <Send className="h-4 w-4" />
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground p-10 text-center animate-in zoom-in-95 duration-500">
                        <div className="h-20 w-20 rounded-3xl bg-primary/5 flex items-center justify-center mb-6">
                            <MessageCircle className="h-10 w-10 text-primary/40" />
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-2">Seu Chat Real-time</h3>
                        <p className="max-w-xs text-sm leading-relaxed">
                            Selecione uma conversa ao lado ou inicie uma nova com os administradores.
                        </p>
                        <Button
                            variant="outline"
                            className="mt-8 rounded-full px-8"
                            onClick={() => setIsSheetOpen(true)}
                        >
                            <Plus className="h-4 w-4 mr-2" /> Nova Conversa
                        </Button>
                    </div>
                )}
            </div>
        </div>
    )
}
