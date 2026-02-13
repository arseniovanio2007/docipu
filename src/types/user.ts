// src/types/user.ts

export type UserRole = 
  | 'DIRECTOR' 
  | 'ADMIN' 
  | 'SECRETARIA_PEDAGOGICA' 
  | 'SECRETARIA_GERAL'

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department: string | null
  phone: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface LoginResponse {
  accessToken: string
  refreshToken: string
  user: User
}

export interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (credentials: LoginCredentials) => Promise<void>
  logout: () => void
}

// Mapear roles para rotas de dashboard
export const ROLE_ROUTES: Record<UserRole, string> = {
  DIRECTOR: '/director',
  ADMIN: '/admin',
  SECRETARIA_PEDAGOGICA: '/secretaria-pedagogica',
  SECRETARIA_GERAL: '/secretaria-geral',
}

// Nomes legíveis dos roles
export const ROLE_NAMES: Record<UserRole, string> = {
  DIRECTOR: 'Diretor',
  ADMIN: 'Administrador',
  SECRETARIA_PEDAGOGICA: 'Secretaria Pedagógica',
  SECRETARIA_GERAL: 'Secretaria Geral',
}