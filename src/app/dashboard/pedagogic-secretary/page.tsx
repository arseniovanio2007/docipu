'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import { Users, FileText, MessageSquare, GraduationCap, Loader2, Award, BookOpen } from 'lucide-react'
import { StatsCard } from '../components/stats-card'
import { DashboardHeader } from '../components/dashboard-header'
import { translateRole, translateDocumentStatus } from '@/lib/util'
import { GeneralSecretaryDashboardSkeleton } from '@/app/components/dashboard/general-secretary-skeleton'

type PedagogicSecretaryDashboardResponse = {
  students: number
  documents: { pending: number; approved: number }
  messages: { total: number }
}

export default function PedagogicSecretaryDashboardPage() {
  const [data, setData] = useState<PedagogicSecretaryDashboardResponse | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function fetchDashboard() {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch('/api/dashboard/pedagogic-secretary')

        if (!res.ok) throw new Error('Erro ao carregar dados')
        const json: PedagogicSecretaryDashboardResponse = await res.json()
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
          <p className="font-bold text-lg">Erro de Conexão com Dados</p>
          <p className="text-sm opacity-80">{error}</p>
        </div>
      </div>
    )
  }

  if (!data) return null

  const documentsChartData = [
    { name: translateDocumentStatus('PENDING'), value: data.documents.pending, color: '#f59e0b' },
    { name: translateDocumentStatus('APPROVED'), value: data.documents.approved, color: '#10b981' },
  ]

  return (
    <div className="p-4 md:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <DashboardHeader
        title="Gestão Pedagógica"
        subtitle="Controle de vida acadêmica, matrículas e documentação escolar."
        icon={BookOpen}
        role={translateRole('PEDAGOGIC_SECRETARY')}
      />

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatsCard
          title="Alunos"
          value={data.students}
          icon={Users}
          color="blue"
          description="Total de alunos sob controle pedagógico"
        />
        <StatsCard
          title="Processos"
          value={data.documents.pending + data.documents.approved}
          icon={FileText}
          color="amber"
          description={`${data.documents.pending} documentos aguardando despacho`}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Document Status - Visual Chart */}
        <Card className="lg:col-span-2 border-none shadow-xl bg-white/40 backdrop-blur-md overflow-hidden">
          <CardHeader className="border-b border-white/50 bg-gradient-to-r from-amber-500/5 to-transparent">
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-600" />
              Status de Documentação Acadêmica
            </CardTitle>
            <CardDescription>Acompanhamento de emissão e aprovação</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={documentsChartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 12, fontWeight: 700 }}
                  />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                  <Tooltip
                    cursor={{ fill: 'rgba(245, 158, 11, 0.05)' }}
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="value" radius={[12, 12, 0, 0]} barSize={60}>
                    {documentsChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Action / Help Area */}
        <Card className="border-none shadow-xl bg-primary text-white overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <GraduationCap className="w-6 h-6" />
              Atividade Letiva
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 relative">
            <p className="text-primary-foreground/90 font-medium italic">
              "A organização pedagógica é o pilar fundamental para o sucesso acadêmico institucional."
            </p>
            <div className="pt-4 border-t border-white/20 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold uppercase tracking-widest opacity-70">Desempenho</span>
                <span className="text-2xl font-black">94%</span>
              </div>
              <div className="w-full bg-white/20 h-2 rounded-full overflow-hidden">
                <div className="bg-white w-[94%] h-full rounded-full shadow-[0_0_10px_white]" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
