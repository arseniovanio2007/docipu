'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import { FileText, Send, Bell, ClipboardList, TrendingUp, History, Loader2, Mail } from 'lucide-react'
import { StatsCard } from '../components/stats-card'
import { DashboardHeader } from '../components/dashboard-header'
import { translateRole, translateDocumentStatus, translateSendStatus } from '@/lib/util'
import { GeneralSecretaryDashboardSkeleton } from '@/app/components/dashboard/general-secretary-skeleton'

type GeneralSecretaryDashboardResponse = {
  documents: {
    total: number
    pending: number
    approved: number
    rejected: number
  }
  documentSendings: {
    total: number
    sent: number
    processing: number
    delivered: number
    failed: number
  }
  notifications: {
    total: number
    unread: number
  }
  reports: {
    total: number
    recent: {
      id: string
      createdBy: {
        id: string
        name: string
      }
    }[]
  }
}

const COLORS = ['#ef4444', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6', '#6366f1']

export default function GeneralSecretaryDashboardPage() {
  const [data, setData] = useState<GeneralSecretaryDashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/dashboard/general-secretary')
        if (!res.ok) throw new Error('Erro ao carregar dashboard')
        const json: GeneralSecretaryDashboardResponse = await res.json()
        setData(json)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erro inesperado')
      } finally {
        setLoading(false)
      }
    }
    fetchDashboard()
  }, [])

  if (loading) {
    return <GeneralSecretaryDashboardSkeleton />
  }

  if (error) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center">
        <div className="p-6 bg-red-50 border border-red-100 rounded-3xl text-red-600">
          <p className="font-bold text-lg">Indisponibilidade de Dados</p>
          <p className="text-sm opacity-80">{error}</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  // Chart data
  const documentsChartData = [
    { name: translateDocumentStatus('PENDING'), value: data.documents.pending, color: '#f59e0b' },
    { name: translateDocumentStatus('APPROVED'), value: data.documents.approved, color: '#10b981' },
    { name: translateDocumentStatus('REJECTED'), value: data.documents.rejected, color: '#ef4444' }
  ]

  const sendingsChartData = [
    { name: translateSendStatus('SENT'), value: data.documentSendings.sent, color: '#3b82f6' },
    { name: translateSendStatus('PROCESSING'), value: data.documentSendings.processing, color: '#8b5cf6' },
    { name: translateSendStatus('DELIVERED'), value: data.documentSendings.delivered, color: '#10b981' },
    { name: translateSendStatus('FAILED'), value: data.documentSendings.failed, color: '#ef4444' }
  ]

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <DashboardHeader
        title="Gestão Administrativa"
        subtitle="Administração centralizada de documentos, notificações e envios."
        icon={ClipboardList}
        role={translateRole('GENERAL_SECRETARY')}
      />

      {/* Main Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Documentação"
          value={data.documents.total}
          icon={FileText}
          color="blue"
          description={`${data.documents.pending} documentos para revisão`}
        />
        <StatsCard
          title="Fluxo de Envios"
          value={data.documentSendings.total}
          icon={Send}
          color="indigo"
          description={`${data.documentSendings.delivered} entregas concluídas`}
        />
        <StatsCard
          title="Notificações"
          value={data.notifications.total}
          icon={Bell}
          color="rose"
          description={`${data.notifications.unread} notificações não lidas`}
        />
        <StatsCard
          title="Relatórios"
          value={data.reports.total}
          icon={ClipboardList}
          color="amber"
          description="Consolidado administrativo"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Documents Chart */}
        <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-white/50 bg-gradient-to-r from-blue-500/5 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600" />
              Processamento de Documentos
            </CardTitle>
            <CardDescription>Eficiência operacional de revisão</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={documentsChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={40}>
                    {documentsChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Sendings Chart */}
        <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-white/50 bg-gradient-to-r from-emerald-500/5 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              Logística de Entrega
            </CardTitle>
            <CardDescription>Rastreamento de envios de documentos</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sendingsChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 11, fontWeight: 700 }}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(16, 185, 129, 0.05)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[8, 8, 0, 0]} barSize={32}>
                    {sendingsChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recents */}
      <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
        <CardHeader className="border-b border-white/50 bg-gradient-to-r from-primary/5 to-transparent">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Processos Consolidados
          </CardTitle>
          <CardDescription>Últimos relatórios gerados pela secretaria</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100/50">
            {data.reports.recent.length > 0 ? (
              data.reports.recent.map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between hover:bg-white/40 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-slate-100 rounded-2xl text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-all duration-300">
                      <Mail className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 tracking-tight">Relatório de Secretaria</p>
                      <p className="text-xs text-muted-foreground font-medium">Protocolo: {r.id}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="text-right hidden sm:block">
                      <p className="text-sm font-bold text-slate-700">{r.createdBy.name}</p>
                      <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Responsável</p>
                    </div>
                    <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]" />
                  </div>
                </div>
              ))
            ) : (
              <div className="p-12 text-center">
                <p className="text-muted-foreground italic font-medium">Nenhum processo recente registrado no protocolo.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
