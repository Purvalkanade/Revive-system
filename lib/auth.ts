import { createClient } from '@/lib/supabase/server'

export async function getSession() {
  const supabase = await createClient()

  try {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()

    if (error || !user) return null

    // Get user profile from database
    const { data: profile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .single()

    if (profileError || !profile) return null

    return {
      user: {
        ...user,
        ...profile,
      },
    }
  } catch (error) {
    console.error('[Auth] Error getting session:', error)
    return null
  }
}

export async function getUserRole() {
  const session = await getSession()
  return session?.user?.role || null
}

export async function requireAuth() {
  const session = await getSession()
  if (!session) {
    throw new Error('Unauthorized')
  }
  return session.user
}

export async function requireRole(requiredRole: string) {
  const user = await requireAuth()
  if (user.role !== requiredRole) {
    throw new Error('Forbidden')
  }
  return user
}

export async function requireRoles(requiredRoles: string[]) {
  const user = await requireAuth()
  if (!requiredRoles.includes(user.role)) {
    throw new Error('Forbidden')
  }
  return user
}
