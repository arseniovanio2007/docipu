'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell, PieChart, Pie } from 'recharts'
import { Users, GraduationCap, ShieldCheck, FileText, MessageSquare, PieChart as PieChartIcon, Send, LayoutDashboard, Loader2 } from 'lucide-react'
import { StatsCard } from '../components/stats-card'
import { DashboardHeader } from '../components/dashboard-header'
import { translateRole, translateDocumentStatus } from '@/lib/util'

type DashboardData = {
  users: {
    total: number
    byRole: Record<string, number>
  }
  students: number
  teachers: number
  documents: {
    total: number
    byStatus: Record<string, number>
  }
  messages: { total: number }
  reports: { total: number }
  documentSendings: { total: number }
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1']

export default function AdminDashboard() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true)
      try {
        const res = await fetch('/api/dashboard/admin')
        const json = await res.json()
        if (!res.ok) throw new Error(json.error || 'Erro ao carregar dashboard')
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
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <Loader2 className="w-12 h-12 text-primary animate-spin" />
        <p className="text-muted-foreground animate-pulse font-medium">Sincronizando dados administrativos...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-8 max-w-2xl mx-auto text-center space-y-4">
        <div className="p-6 bg-red-50 border border-red-100 rounded-3xl text-red-600">
          <p className="font-bold text-lg">Erro ao carregar o painel</p>
          <p className="text-sm opacity-80">{error}</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const documentData = Object.entries(data.documents.byStatus).map(([status, count]) => ({
    name: translateDocumentStatus(status),
    value: count
  }))

  const roleData = Object.entries(data.users.byRole).map(([role, count]) => ({
    name: translateRole(role),
    value: count
  }))

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in duration-500">
      <DashboardHeader
        title="Painel Administrativo"
        subtitle="Visão geral do sistema e controle de acessos."
        icon={LayoutDashboard}
        role="Administrador"
      />

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatsCard
          title="Usuários Ativos"
          value={data.users.total}
          icon={Users}
          color="primary"
          description="Total de contas registradas"
        />
        <StatsCard
          title="Alunos"
          value={data.students}
          icon={GraduationCap}
          color="blue"
          description="Estudantes matriculados"
        />
        <StatsCard
          title="Documentos"
          value={data.documents.total}
          icon={FileText}
          color="green"
          description="Processados no sistema"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* User Roles Breakdown */}
        <Card className="lg:col-span-1 border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-slate-100/50">
            <CardTitle className="flex items-center gap-2 text-slate-800">
              <Users className="w-5 h-5 text-primary" />
              Distribuição de Funções
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[200px] w-full mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={roleData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {roleData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              {roleData.map((item, index) => (
                <div key={item.name} className="flex items-center justify-between p-2 rounded-xl bg-white/50 border border-white/80 shadow-sm transition-transform hover:scale-[1.02]">
                  <div className="flex items-center gap-3">
                    <div className="w-2 h-6 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="font-bold text-slate-700 uppercase text-[10px] tracking-wider">{item.name}</span>
                  </div>
                  <span className="text-sm font-black text-slate-900">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Charts & Secondary Stats */}
        <div className="lg:col-span-2 space-y-8">
          {/* Documents Chart */}
          <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
            <CardHeader className="border-b border-slate-100/50">
              <CardTitle className="flex items-center gap-2 text-slate-800">
                <PieChartIcon className="w-5 h-5 text-emerald-500" />
                Fluxo de Documentos
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={documentData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="name"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }}
                    />
                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: '#64748b', fontSize: 12 }}
                    />
                    <Tooltip
                      cursor={{ fill: '#f1f5f9' }}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={40}>
                      {documentData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Bottom Row Activity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-3xl bg-emerald-500 text-white shadow-lg shadow-emerald-100 space-y-2">
              <LayoutDashboard className="w-8 h-8 opacity-50" />
              <p className="text-xs uppercase font-bold tracking-tighter opacity-80">Relatórios</p>
              <h4 className="text-3xl font-black">{data.reports.total}</h4>
            </div>
            <div className="p-6 rounded-3xl bg-blue-500 text-white shadow-lg shadow-blue-100 space-y-2">
              <Send className="w-8 h-8 opacity-50" />
              <p className="text-xs uppercase font-bold tracking-tighter opacity-80">Envios</p>
              <h4 className="text-3xl font-black">{data.documentSendings.total}</h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
