import type { NextAuthConfig } from "next-auth"

enum Role {
    ADMIN = 'ADMIN',
    DIRECTOR = 'DIRECTOR',
    PEDAGOGIC_SECRETARY = 'PEDAGOGIC_SECRETARY',
    GENERAL_SECRETARY = 'GENERAL_SECRETARY',
}

const roleRedirectMap: Record<string, string> = {
    [Role.ADMIN]: '/dashboard/admin',
    [Role.DIRECTOR]: '/dashboard/director',
    [Role.PEDAGOGIC_SECRETARY]: '/dashboard/pedagogic-secretary',
    [Role.GENERAL_SECRETARY]: '/dashboard/general-secretary',
}

export const authConfig = {
    pages: {
        signIn: '/login',
    },
    callbacks: {
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.role = user.role
                token.id = user.id
                token.active = user.active
                token.avatar = user.avatar
                token.phone = user.phone
                token.department = user.department
            }
            if (trigger === "update" && session) {
                // When we call update() on the client, this trigger is hit
                if (session.name) token.name = session.name
                if (session.avatar) token.avatar = session.avatar
                if (session.phone) token.phone = session.phone
            }
            return token
        },
        async session({ session, token }) {
            if (token && session.user) {
                session.user.role = token.role as string
                session.user.id = token.id as string
                session.user.active = token.active as boolean
                session.user.avatar = token.avatar as string
                session.user.phone = token.phone as string
                session.user.department = token.department as string
            }
            return session
        },
        authorized({ auth, request: { nextUrl } }) {
            const isLoggedIn = !!auth?.user
            const isOnDashboard = nextUrl.pathname.startsWith('/dashboard')

            if (isOnDashboard) {
                if (isLoggedIn) {
                    const userRole = auth.user.role as string
                    const allowedPath = roleRedirectMap[userRole]

                    if (allowedPath && !nextUrl.pathname.startsWith(allowedPath)) {
                        return Response.redirect(new URL(allowedPath, nextUrl))
                    }
                    return true
                }
                return false
            } else if (isLoggedIn) {
                const isPublicPath = nextUrl.pathname === '/login' || nextUrl.pathname === '/'
                if (isPublicPath) {
                    const userRole = auth.user.role as string
                    const target = roleRedirectMap[userRole] || '/dashboard'
                    return Response.redirect(new URL(target, nextUrl))
                }
            }
            return true
        },
    },
    providers: [],
} satisfies NextAuthConfig
