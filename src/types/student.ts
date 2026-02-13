import { Gender, Shift } from '@/generated/prisma/enums'

export interface Class {
  id: string
  name: string
}

export interface Enrollment {
  id: string
  year: number
  shift: Shift
  class: Class
}

export interface Student {
  id: string
  fullName: string
  registration: string
  processNumber: string
  bi?: string
  rg?: string
  birthDate: string
  gender?: Gender
  address?: string
  city?: string
  parentName?: string
  parentBi?: string
  parentPhone?: string
  parentEmail?: string
  active?: boolean
  locker?: string
  drawer?: string
  row?: string
  column?: string
  cell?: string
  enrollments: Enrollment[]
  createdAt: string
}
