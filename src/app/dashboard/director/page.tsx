'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import { GraduationCap, Users, FileText, ClipboardList, TrendingUp, History, Loader2, Award } from 'lucide-react'
import { StatsCard } from '../components/stats-card'
import { DashboardHeader } from '../components/dashboard-header'
import { translateRole, translateDocumentStatus, translateGradeStatus } from '@/lib/util'

type DirectorDashboardResponse = {
  students: { total: number; active: number }
  classes: { total: number; active: number }
  documents: { pending: number; approved: number; rejected: number }
  grades: { pending: number; signed: number }
  reports: { total: number; recent: { id: string; createdBy: { id: string; name: string } }[] }
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

export default function DirectorDashboardPage() {
  const [data, setData] = useState<DirectorDashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/dashboard/director')
        if (!res.ok) throw new Error('Erro ao carregar dados')
        const json: DirectorDashboardResponse = await res.json()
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
        <p className="text-muted-foreground animate-pulse font-medium">Carregando visão institucional...</p>
      </div>
    )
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

  // Process data for charts
  const documentsChartData = [
    { name: translateDocumentStatus('PENDING'), value: data.documents.pending, color: '#f59e0b' },
    { name: translateDocumentStatus('APPROVED'), value: data.documents.approved, color: '#10b981' },
    { name: translateDocumentStatus('REJECTED'), value: data.documents.rejected, color: '#ef4444' },
  ]

  const gradesChartData = [
    { name: translateGradeStatus('PENDING'), value: data.grades.pending, color: '#8b5cf6' },
    { name: translateGradeStatus('SIGNED'), value: data.grades.signed, color: '#3b82f6' },
  ]

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <DashboardHeader
        title="Gestão Institucional"
        subtitle="Monitore o desempenho acadêmico e administrativo em tempo real."
        icon={TrendingUp}
        role={translateRole('DIRECTOR')}
      />

      {/* Primary Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Alunos"
          value={data.students.total}
          icon={Users}
          color="blue"
          description={`${data.students.active} alunos ativos no momento`}
        />
        <StatsCard
          title="Turmas"
          value={data.classes.total}
          icon={GraduationCap}
          color="indigo"
          description={`${data.classes.active} turmas em atividade`}
        />
        <StatsCard
          title="Documentos"
          value={data.documents.pending + data.documents.approved + data.documents.rejected}
          icon={FileText}
          color="amber"
          description={`${data.documents.pending} aguardando revisão`}
        />
        <StatsCard
          title="Assinaturas"
          value={data.grades.signed}
          icon={Award}
          color="green"
          description={`${data.grades.pending} pautas pendentes`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Documents Distribution */}
        <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-white/50 bg-gradient-to-r from-amber-500/5 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-amber-600" />
              Status de Documentação
            </CardTitle>
            <CardDescription>Distribuição dos fluxos administrativos</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={documentsChartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#e2e8f0" />
                  <XAxis type="number" hide />
                  <YAxis
                    dataKey="name"
                    type="category"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }}
                    width={100}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(245, 158, 11, 0.05)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={32}>
                    {documentsChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pautas Distribution */}
        <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-white/50 bg-gradient-to-r from-blue-500/5 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              Progresso de Pautas
            </CardTitle>
            <CardDescription>Consolidação de notas e assinaturas</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={gradesChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={40}>
                    {gradesChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Relatórios recentes */}
      <Card className="border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
        <CardHeader className="border-b border-white/50">
          <CardTitle className="flex items-center gap-2">
            <History className="w-5 h-5 text-primary" />
            Atividades Recentes
          </CardTitle>
          <CardDescription>Últimos 5 relatórios e processos iniciados</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100/50">
            {data.reports.recent.length > 0 ? (
              data.reports.recent.map((r) => (
                <div key={r.id} className="p-4 flex items-center justify-between hover:bg-white/40 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-slate-100 rounded-xl text-slate-500 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">Relatório Acadêmico</p>
                      <p className="text-xs text-muted-foreground">ID: {r.id}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-700">Por: {r.createdBy.name}</p>
                    <span className="text-[10px] uppercase font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">Processado</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-muted-foreground italic">
                Nenhuma atividade recente registrada.
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
