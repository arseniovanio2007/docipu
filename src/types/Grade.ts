import { GradeStatus } from '@/generated/prisma/enums'

export interface Grade {
  id: string
  subject: string
  classId: string
  period: string
  year: number
  status: GradeStatus
  fileUrl?: string
  observations?: string
  createdById: string
  createdBy: {
    id: string
    name: string
  }
  class: {
    id: string
    name: string
    grade: string
    section: string
    year: number
  }
  sentAt: string
  createdAt: string
  updatedAt: string
}
