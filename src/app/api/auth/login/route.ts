import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password } = body

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      )
    }

    const cookieStore = await cookies()
    
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return cookieStore.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, {
                ...options,
                httpOnly: true,
                sameSite: 'lax',
                secure: process.env.NODE_ENV === 'production',
                path: '/',
              })
            })
          },
        },
      }
    )

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      logger.error('Login failed', { 
        error: error.message, 
        code: error.name,
        email,
        status: error.status,
        cause: error.cause
      })
      
      let userMessage = 'Invalid email or password'
      if (error.message.includes('Email not confirmed')) {
        userMessage = 'Please confirm your email address to log in'
      } else if (error.message.includes('Invalid login credentials')) {
        userMessage = 'Invalid email or password'
      }
      
      return NextResponse.json(
        { error: userMessage, details: error.message },
        { status: 401 }
      )
    }

    logger.info('User logged in successfully', { userId: data.user.id, email })

    return NextResponse.json({
      message: 'Login successful',
      user: data.user,
    })
  } catch (error) {
    logger.error('Login error', { error })
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}