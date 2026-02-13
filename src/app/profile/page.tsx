'use client'

import * as React from 'react'
import { useState, useEffect } from 'react'
import { useAuth } from '@/context/AuthContext'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { User, Lock, Phone, Mail, Shield, Loader2, CheckCircle2, AlertCircle, Building2, Camera } from 'lucide-react'
import { DashboardHeader } from '../dashboard/components/dashboard-header'
import { translateRole } from '@/lib/util'

export default function ProfilePage() {
    const { user, update } = useAuth()
    const [loading, setLoading] = useState(false)
    const [success, setSuccess] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Profile Form State
    const [name, setName] = useState('')
    const [phone, setPhone] = useState('')
    const [avatar, setAvatar] = useState<File | null>(null)
    const [avatarPreview, setAvatarPreview] = useState<string | null>(null)

    // Password Form State
    const [currentPassword, setCurrentPassword] = useState('')
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    useEffect(() => {
        if (user) {
            setName(user.name || '')
            setPhone(user.phone || '')
            setAvatarPreview(user.avatar || null)
        }
    }, [user])

    const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            setAvatar(file)
            setAvatarPreview(URL.createObjectURL(file))
        }
    }

    const handleUpdateProfile = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return

        setLoading(true)
        setSuccess(null)
        setError(null)

        try {
            const formData = new FormData()
            formData.append('name', name)
            formData.append('phone', phone)
            if (avatar) {
                formData.append('avatar', avatar)
            }

            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PATCH',
                body: formData
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Erro ao atualizar perfil')

            // Update session via NextAuth update()
            await update({
                name: data.name,
                phone: data.phone,
                avatar: data.avatar
            })

            setSuccess('Perfil atualizado com sucesso!')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro inesperado')
        } finally {
            setLoading(false)
        }
    }

    const handleUpdatePassword = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!user) return

        if (newPassword !== confirmPassword) {
            setError('As senhas não coincidem')
            return
        }

        setLoading(true)
        setSuccess(null)
        setError(null)

        try {
            const formData = new FormData()
            formData.append('password', newPassword)

            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PATCH',
                body: formData
            })

            const data = await res.json()
            if (!res.ok) throw new Error(data.error || 'Erro ao atualizar senha')

            setSuccess('Senha atualizada com sucesso!')
            setCurrentPassword('')
            setNewPassword('')
            setConfirmPassword('')
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Erro inesperado')
        } finally {
            setLoading(false)
        }
    }

    if (!user) return null

    return (
        <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
            <DashboardHeader
                title="Meu Perfil"
                subtitle="Gerencie suas informações pessoais e configurações de segurança."
                icon={User}
                role={user.role}
            />

            {(success || error) && (
                <div className={`p-4 rounded-2xl border flex items-center gap-3 animate-in slide-in-from-top-2 duration-300 ${success ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-700'
                    }`}>
                    {success ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                    <p className="text-sm font-bold">{success || error}</p>
                </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - User Card & Info */}
                <div className="space-y-8 lg:col-span-1">
                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
                        <div className="h-24 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900" />
                        <CardContent className="pt-0 relative">
                            <div className="flex flex-col items-center -mt-12 space-y-4">
                                <div className="relative group/avatar">
                                    <div className="w-24 h-24 rounded-3xl bg-white p-2 shadow-2xl border border-slate-100 overflow-hidden">
                                        {avatarPreview ? (
                                            <img
                                                src={avatarPreview}
                                                alt="Avatar"
                                                className="w-full h-full object-cover rounded-2xl"
                                            />
                                        ) : (
                                            <div className="w-full h-full rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                                                <User className="w-12 h-12" />
                                            </div>
                                        )}
                                    </div>
                                    <label
                                        htmlFor="avatar-upload"
                                        className="absolute -bottom-2 -right-2 w-8 h-8 bg-slate-900 text-white rounded-xl flex items-center justify-center cursor-pointer shadow-lg hover:bg-slate-800 transition-colors border-2 border-white"
                                        title="Alterar Avatar"
                                    >
                                        <Camera className="w-4 h-4" />
                                        <input
                                            id="avatar-upload"
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            onChange={handleAvatarChange}
                                        />
                                    </label>
                                </div>
                                <div className="text-center">
                                    <h3 className="text-xl font-black text-slate-900">{user.name}</h3>
                                    <p className="text-xs font-bold text-primary uppercase tracking-widest mt-1">{translateRole(user.role)}</p>
                                </div>
                            </div>

                            <div className="mt-8 space-y-4">
                                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 border border-white/80 shadow-sm transition-transform hover:scale-[1.02]">
                                    <Mail className="w-4 h-4 text-slate-400" />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-tight">E-mail</span>
                                        <span className="text-sm font-bold text-slate-700">{user.email}</span>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3 p-3 rounded-2xl bg-white/50 border border-white/80 shadow-sm transition-transform hover:scale-[1.02]">
                                    <Building2 className="w-4 h-4 text-slate-400" />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase font-bold text-slate-500 tracking-tight">Departamento</span>
                                        <span className="text-sm font-bold text-slate-700">{user.department || 'Não definido'}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl bg-slate-900 text-white overflow-hidden relative group p-1">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-sm uppercase tracking-widest font-black opacity-80">
                                <Shield className="w-4 h-4" />
                                Segurança Ativa
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-xs font-medium opacity-70 leading-relaxed">
                                Para proteger seus dados, recomendamos alterar sua senha periodicamente e não compartilhá-la com terceiros.
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Right Column - Forms */}
                <div className="space-y-8 lg:col-span-2">
                    {/* Personal Info Form */}
                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
                        <CardHeader className="border-b border-slate-100/50 flex flex-row items-center justify-between">
                            <div>
                                <CardTitle className="text-slate-900">Informações Pessoais</CardTitle>
                                <CardDescription>Atualize seus dados de contacto.</CardDescription>
                            </div>
                        </CardHeader>
                        <CardContent className="p-8">
                            <form onSubmit={handleUpdateProfile} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Nome Completo</Label>
                                        <div className="relative">
                                            <Input
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                className="h-12 rounded-xl border-slate-200 bg-white/60 focus:bg-white focus:ring-1 focus:ring-slate-900 pl-11 shadow-sm"
                                                placeholder="Nome completo..."
                                            />
                                            <User className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-400" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Telemóvel</Label>
                                        <div className="relative">
                                            <Input
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="h-12 rounded-xl border-slate-200 bg-white/60 focus:bg-white focus:ring-1 focus:ring-slate-900 pl-11 shadow-sm"
                                                placeholder="+244 000 000 000"
                                            />
                                            <Phone className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-400" />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end pt-4">
                                    <Button
                                        type="submit"
                                        className="h-12 px-8 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold transition-all shadow-lg active:scale-[0.98]"
                                        disabled={loading}
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        Guardar Alterações
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Password Update Form */}
                    <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
                        <CardHeader className="border-b border-slate-100/50">
                            <CardTitle className="text-slate-900 text-lg flex items-center gap-2">
                                <Lock className="w-5 h-5 text-slate-400" />
                                Alterar Palavra-passe
                            </CardTitle>
                            <CardDescription>Mantenha sua conta protegida com uma senha forte.</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8">
                            <form onSubmit={handleUpdatePassword} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Nova Palavra-passe</Label>
                                        <div className="relative">
                                            <Input
                                                type="password"
                                                value={newPassword}
                                                onChange={(e) => setNewPassword(e.target.value)}
                                                className="h-12 rounded-xl border-slate-200 bg-white/60 focus:bg-white focus:ring-1 focus:ring-slate-900 pl-11 shadow-sm"
                                                placeholder="••••••••••••"
                                            />
                                            <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-400" />
                                        </div>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-[11px] font-bold uppercase tracking-wider text-slate-500 ml-1">Confirmar Nova Palavra-passe</Label>
                                        <div className="relative">
                                            <Input
                                                type="password"
                                                value={confirmPassword}
                                                onChange={(e) => setConfirmPassword(e.target.value)}
                                                className="h-12 rounded-xl border-slate-200 bg-white/60 focus:bg-white focus:ring-1 focus:ring-slate-900 pl-11 shadow-sm"
                                                placeholder="••••••••••••"
                                            />
                                            <Lock className="absolute left-4 top-3.5 w-4.5 h-4.5 text-slate-400" />
                                        </div>
                                    </div>
                                </div>
                                <div className="flex justify-end pt-4">
                                    <Button
                                        type="submit"
                                        className="h-12 px-8 rounded-xl bg-white border-2 border-slate-200 hover:border-slate-900 text-slate-900 font-bold transition-all shadow-sm active:scale-[0.98]"
                                        disabled={loading || !newPassword}
                                    >
                                        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                                        Atualizar Senha
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    )
}
