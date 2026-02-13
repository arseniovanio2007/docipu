import bcrypt from 'bcryptjs'
import { auth } from "@/auth"

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12)
}

export async function verifyPassword(password: string, hash: string) {
  return bcrypt.compare(password, hash)
}

/**
 * Helper to get the current user session in Server Components or API Routes.
 * Replaces legacy JWT getCurrentUser(token) logic.
 */
export async function getCurrentUser() {
  const session = await auth()
  return session?.user
}