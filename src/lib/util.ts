import { ZodError } from 'zod'

interface PrismaError {
  code?: string
  message?: string
}

export function handleError(error: unknown) {
  console.error('[Error Utility]:', error)

  if (error instanceof ZodError) {
    return {
      error: 'Dados inválidos',
      details: error.issues.map(e => ({ path: e.path, message: e.message })),
      status: 400
    }
  }

  const err = error as PrismaError

  // Prisma unique constraint
  if (err.code === 'P2002') {
    return { error: 'Já existe um registo com estes dados (conflito de duplicado)', status: 409 }
  }

  // Prisma foreign key constraint
  if (err.code === 'P2003') {
    return { error: 'Não é possível remover ou alterar este registo pois está a ser utilizado noutro local', status: 400 }
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    return { error: 'O registo solicitado não foi encontrado', status: 404 }
  }

  return { error: 'Ocorreu um erro inesperado no servidor. Por favor, tente novamente mais tarde', status: 500 }
}

export function translateRole(role?: string) {
  if (!role) return 'N/A'

  const roles: Record<string, string> = {
    'ADMIN': 'Administrador',
    'DIRECTOR': 'Diretor',
    'PEDAGOGIC_SECRETARY': 'Secretário Pedagógico',
    'GENERAL_SECRETARY': 'Secretário Geral',
  }

  return roles[role] || role
}

export function translateDocumentStatus(status?: string) {
  if (!status) return 'N/A'
  const statuses: Record<string, string> = {
    'PENDING': 'Pendente',
    'PROCESSING': 'Processando',
    'APPROVED': 'Aprovado',
    'REVIEWED': 'Revisado',
    'ARCHIVED': 'Arquivado',
    'REJECTED': 'Rejeitado',
  }
  return statuses[status] || status
}

export function translateGradeStatus(status?: string) {
  if (!status) return 'N/A'
  const statuses: Record<string, string> = {
    'PENDING': 'Pendente',
    'SIGNED': 'Assinada',
    'REJECTED': 'Rejeitada',
    'ARCHIVED': 'Arquivada',
  }
  return statuses[status] || status
}

export function translateSendStatus(status?: string) {
  if (!status) return 'N/A'
  const statuses: Record<string, string> = {
    'SENT': 'Enviado',
    'PROCESSING': 'Em Processamento',
    'DELIVERED': 'Entregue',
    'FAILED': 'Falhado',
  }
  return statuses[status] || status
}

export function translateEnrollmentStatus(status?: string) {
  if (!status) return 'N/A'
  const statuses: Record<string, string> = {
    'ACTIVE': 'Ativo',
    'TRANSFERRED': 'Transferido',
    'COMPLETED': 'Concluído',
    'CANCELLED': 'Cancelado',
  }
  return statuses[status] || status
}
