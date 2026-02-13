export enum Role {
  ADMIN = 'ADMIN',
  DIRECTOR = 'DIRECTOR',
  PEDAGOGIC_SECRETARY = 'PEDAGOGIC_SECRETARY',
  GENERAL_SECRETARY = 'GENERAL_SECRETARY',
}

export interface User {
  id: string
  email: string
  name: string
  role: Role
  department?: string | null
  phone?: string | null
  avatar?: string | null
  active: boolean
  createdAt?: string
}

export interface AuthResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  name: string
  role: Role
  phone?: string
  department?: string
}