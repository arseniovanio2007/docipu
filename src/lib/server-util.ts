import { NextRequest } from 'next/server'
import { getCurrentUser } from './auth'

export async function authenticateRequest(request: NextRequest) {
    const user = await getCurrentUser()
    if (!user) return { error: 'Sessão inválida ou expirada', status: 401 }
    if (!user.active) return { error: 'A sua conta encontra-se inativa', status: 403 }

    return { user }
}

export async function authorizeRequest(request: NextRequest, allowedRoles: string[]) {
    const auth = await authenticateRequest(request)
    if ('error' in auth) return auth

    if (!allowedRoles.includes(auth.user.role)) {
        return { error: 'Não tem permissão para realizar esta ação', status: 403 }
    }

    return { user: auth.user }
}
