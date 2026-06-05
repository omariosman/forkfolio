import { createServerClient } from '@supabase/ssr'
import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { logger } from '@/lib/logger'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { email, password, full_name } = body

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
          setAll() {},
        },
      }
    )

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: full_name || '',
        },
      },
    })

    if (error) {
      logger.error('Registration failed', { error: error.message, email })
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      )
    }

    if (data.user) {
      const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY
      
      if (serviceRoleKey) {
        const adminSupabase = createServerClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          serviceRoleKey,
          {
            cookies: {
              getAll() {
                return []
              },
              setAll() {},
            },
          }
        )
        
        await adminSupabase.auth.admin.updateUserById(data.user.id, {
          email_confirm: true,
        })
        
        logger.info('Email auto-confirmed', { userId: data.user.id, email })
      }

      const { error: profileError } = await supabase.from('profiles').insert({
        user_id: data.user.id,
        email: data.user.email!,
        full_name: full_name || null,
        avatar_url: data.user.user_metadata?.avatar_url || null,
      })

      if (profileError) {
        logger.error('Profile creation failed', { error: profileError.message })
      }
    }

    logger.info('User registered successfully', { 
      userId: data.user?.id, 
      email,
      session: !!data.session,
      userEmail: data.user?.email
    })

    return NextResponse.json({
      message: 'Registration successful',
      user: data.user,
      session: !!data.session,
    })
  } catch (error) {
    logger.error('Registration error', { error })
    return NextResponse.json(
      { error: 'An unexpected error occurred' },
      { status: 500 }
    )
  }
}