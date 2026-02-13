'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent } from '@/components/ui/card'
import { User, Shield, GraduationCap, MapPin, Phone, Mail, Hash, Calendar, Box, Layers, AlignLeft, Columns, Grid3X3 } from 'lucide-react'
import { Student } from '@/types/student'
import { cn } from '@/lib/utils'

interface StudentFormProps {
  student?: Student
  classrooms: any[]
  onSubmit: (data: any) => Promise<void>
  onDelete?: () => Promise<void>
}

export function StudentsForm({ student, classrooms, onSubmit, onDelete }: StudentFormProps) {
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const data = Object.fromEntries(formData.entries())

    // Convert year to number
    if (data.year) data.year = Number(data.year)

    try {
      await onSubmit(data)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8 pb-12">
      {/* Dados Pessoais */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-primary/10">
          <div className="p-2 bg-primary/10 rounded-lg text-primary">
            <User className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800">Dados Pessoais</h2>
        </div>

        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Nome Completo</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input name="fullName" defaultValue={student?.fullName} required placeholder="Ex: João Silva" className="pl-9 bg-white/70" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Matrícula</Label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input name="registration" defaultValue={student?.registration} required placeholder="Nº de Matrícula" className="pl-9 bg-white/70" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Nº de Processo</Label>
              <div className="relative">
                <Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input name="processNumber" defaultValue={student?.processNumber} required placeholder="Nº de Processo" className="pl-9 bg-white/70" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">BI / Identidade</Label>
              <Input name="bi" defaultValue={student?.bi} placeholder="Nº do BI" className="bg-white/70" />
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Data de Nascimento</Label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground z-10" />
                <Input
                  name="birthDate"
                  type="date"
                  defaultValue={student?.birthDate ? student.birthDate.slice(0, 10) : ''}
                  required
                  className="pl-9 bg-white/70 block"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Gênero</Label>
              <Select name="gender" defaultValue={student?.gender || ''}>
                <SelectTrigger className="bg-white/70 w-full">
                  <SelectValue placeholder="Selecione o gênero" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MALE">Masculino</SelectItem>
                  <SelectItem value="FEMALE">Feminino</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2 md:col-span-2 lg:col-span-3">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Endereço</Label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input name="address" defaultValue={student?.address} placeholder="Rua, Bairro, Cidade" className="pl-9 bg-white/70" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Dados do Responsável */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-primary/10">
          <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
            <Phone className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800">Responsável</h2>
        </div>

        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Nome do Responsável</Label>
              <Input name="parentName" defaultValue={student?.parentName} placeholder="Nome do Pai/Mãe/Tutor" className="bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">BI do Responsável</Label>
              <Input name="parentBi" defaultValue={student?.parentBi} placeholder="BI do Responsável" className="bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Telefone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input name="parentPhone" defaultValue={student?.parentPhone} placeholder="Ex: +244 999 999 999" className="pl-9 bg-white/70" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input name="parentEmail" type="email" defaultValue={student?.parentEmail} placeholder="email@exemplo.com" className="pl-9 bg-white/70" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Matrícula e Turma */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-primary/10">
          <div className="p-2 bg-green-50 text-green-600 rounded-lg">
            <GraduationCap className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800">Vida Escolar</h2>
        </div>

        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Turma</Label>
              <Select name="classId" defaultValue={student?.enrollments?.[0]?.classId || ''}>
                <SelectTrigger className="bg-white/70">
                  <SelectValue placeholder="Selecione a turma" />
                </SelectTrigger>
                <SelectContent>
                  {classrooms.map((cls) => (
                    <SelectItem key={cls.id} value={cls.id}>
                      {cls.name} ({cls.grade}-{cls.section})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Ano Letivo</Label>
              <Input name="year" type="number" defaultValue={student?.enrollments?.[0]?.year || new Date().getFullYear()} className="bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-xs uppercase font-bold text-muted-foreground tracking-wider">Turno</Label>
              <Select name="shift" defaultValue={student?.enrollments?.[0]?.shift || 'MANHÃ'}>
                <SelectTrigger className="bg-white/70">
                  <SelectValue placeholder="Turno" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="MANHÃ">MANHÃ</SelectItem>
                  <SelectItem value="TARDE">TARDE</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Localização Física (Armários) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 pb-2 border-b border-primary/10">
          <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
            <Box className="w-5 h-5" />
          </div>
          <h2 className="text-xl font-semibold text-slate-800">Localização e Organização</h2>
        </div>

        <Card className="border-none shadow-sm bg-white/50 backdrop-blur-sm">
          <CardContent className="p-6 grid grid-cols-2 md:grid-cols-5 gap-4">
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                <Box className="w-3 h-3" /> Armário
              </Label>
              <Input name="locker" defaultValue={student?.locker} placeholder="00" className="text-center bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                <Layers className="w-3 h-3" /> Gaveta
              </Label>
              <Input name="drawer" defaultValue={student?.drawer} placeholder="00" className="text-center bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                <AlignLeft className="w-3 h-3" /> Fila
              </Label>
              <Input name="row" defaultValue={student?.row} placeholder="A" className="text-center bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                <Columns className="w-3 h-3" /> Coluna
              </Label>
              <Input name="column" defaultValue={student?.column} placeholder="1" className="text-center bg-white/70" />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider flex items-center gap-1">
                <Grid3X3 className="w-3 h-3" /> Célula
              </Label>
              <Input name="cell" defaultValue={student?.cell} placeholder="A1" className="text-center bg-white/70" />
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Ações */}
      <div className="flex flex-col sm:flex-row justify-end items-center gap-4 pt-6">
        {onDelete && (
          <Button
            type="button"
            variant="ghost"
            className="w-full sm:w-auto text-destructive hover:bg-destructive/10"
            onClick={onDelete}
          >
            Excluir Registro
          </Button>
        )}
        <Button
          type="submit"
          disabled={loading}
          className="w-full sm:w-auto px-8 bg-primary hover:bg-primary/90 shadow-lg shadow-primary/20"
        >
          {loading ? 'Processando...' : student ? 'Salvar Alterações' : 'Criar Aluno'}
        </Button>
      </div>
    </form>
  )
}
