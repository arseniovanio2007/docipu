import { type DefaultSession } from "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
    /**
     * Returned by `useSession`, `getSession` and received as a prop on the `SessionProvider` React Context
     */
    interface Session {
        user: {
            /** The user's role. */
            role: string
            id: string
            active: boolean
            phone?: string | null
            department?: string | null
            avatar?: string | null
        } & DefaultSession["user"]
    }

    interface User {
        id?: string
        role?: string
        active?: boolean
        phone?: string | null
        department?: string | null
        avatar?: string | null
    }
}

declare module "next-auth/jwt" {
    /** Returned by the `jwt` callback and `auth`, when using JWT sessions */
    interface JWT {
        /** OpenID ID Token */
        role?: string
        id?: string
        active?: boolean
        phone?: string | null
        department?: string | null
        avatar?: string | null
    }
}
