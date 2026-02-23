import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { loginSchema } from '@/lib/validations'
import { getDemoUserByEmail } from '@/lib/demo-data'
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate input
    const validation = loginSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    const { email, password } = validation.data

    if (!isSupabaseConfigured()) {
      const user = getDemoUserByEmail(email)
      if (!user) {
        return NextResponse.json(
          {
            error:
              'Demo mode: use admin@demo.com, owner@demo.com, or user@demo.com with any password',
          },
          { status: 401 }
        )
      }

      return NextResponse.json(
        {
          success: true,
          message: 'Login successful (demo mode)',
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            address: user.address,
          },
        },
        { status: 200 }
      )
    }

    const supabase = await createClient()

    // Find user by email
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('email', email)
      .single()

    if (userError || !user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Check if user is active
    if (!user.is_active) {
      return NextResponse.json(
        { error: 'User account is inactive' },
        { status: 403 }
      )
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash)
    if (!passwordMatch) {
      // Log failed login attempt
      await supabase.from('audit_log').insert({
        user_id: user.id,
        action: 'FAILED_LOGIN_ATTEMPT',
        resource_type: 'users',
        resource_id: user.id,
      })

      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      )
    }

    // Log successful login
    await supabase.from('audit_log').insert({
      user_id: user.id,
      action: 'USER_LOGIN',
      resource_type: 'users',
      resource_id: user.id,
    })

    // Return user data (in a real app, you'd create a session/JWT here)
    return NextResponse.json(
      {
        success: true,
        message: 'Login successful',
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          address: user.address,
        },
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
