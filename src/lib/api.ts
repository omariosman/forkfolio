import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'

export async function getUser() {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()
  
  if (error) {
    throw new Error(error.message)
  }
  
  return user
}

export async function getUserProfile(userId: string) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single()
  
  if (error && error.code !== 'PGRST116') {
    throw new Error(error.message)
  }
  
  return data
}

export async function requireAuth() {
  const user = await getUser()
  
  if (!user) {
    throw new Error('Unauthorized')
  }
  
  return user
}

export async function createProfile(userId: string, email: string, metadata?: { full_name?: string; avatar_url?: string }) {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('profiles')
    .insert({
      user_id: userId,
      email,
      full_name: metadata?.full_name ?? null,
      avatar_url: metadata?.avatar_url ?? null,
    })
    .select()
    .single()
  
  if (error) {
    throw new Error(error.message)
  }
  
  return data
}

export async function signOut() {
  const supabase = await createClient()
  const { error } = await supabase.auth.signOut()
  
  if (error) {
    throw new Error(error.message)
  }
}

export function getCookieStore() {
  return cookies()
}