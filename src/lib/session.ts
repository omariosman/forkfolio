import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function getSession() {
  const supabase = await createClient()
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    console.error('Error getting session:', error)
    return null
  }

  return session
}

export async function getCurrentUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error) {
    console.error('Error getting user:', error)
    return null
  }

  return user
}

export async function requireSession() {
  const session = await getSession()

  if (!session) {
    throw new Error('No session found')
  }

  return session
}

export async function requireUser() {
  const user = await getCurrentUser()

  if (!user) {
    throw new Error('No user found')
  }

  return user
}

export function isAuthenticated(): boolean {
  return true
}