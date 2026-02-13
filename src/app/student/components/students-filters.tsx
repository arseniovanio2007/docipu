'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Search, Users, XCircle } from 'lucide-react'

export function StudentsFilters({
  onFilter,
}: {
  onFilter: (filters: any) => void
}) {
  const [fullName, setFullName] = useState('')
  const [registration, setRegistration] = useState('')

  const handleFilter = () => {
    onFilter({ fullName, registration })
  }

  const handleClear = () => {
    setFullName('')
    setRegistration('')
    onFilter({ fullName: '', registration: '' })
  }

  return (
    <div className="flex flex-col sm:flex-row gap-3 bg-white/40 backdrop-blur-md p-4 rounded-xl border border-white/20 shadow-sm">
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar por nome..."
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="pl-9 bg-white/50 border-white/30 focus:bg-white transition-all"
        />
      </div>
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Matrícula..."
          value={registration}
          onChange={(e) => setRegistration(e.target.value)}
          className="pl-9 bg-white/50 border-white/30 focus:bg-white transition-all"
        />
      </div>

      <div className="flex gap-2">
        <Button
          onClick={handleFilter}
          className="flex-1 sm:flex-none bg-primary hover:bg-primary/90 shadow-sm shadow-primary/20"
        >
          Filtrar
        </Button>
        {(fullName || registration) && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClear}
            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10"
          >
            <XCircle className="w-5 h-5" />
          </Button>
        )}
      </div>
    </div>
  )
}
