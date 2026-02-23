import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { requireRoles } from '@/lib/auth'
import { userManagementSchema } from '@/lib/validations'
import bcrypt from 'bcryptjs'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { demoUsers } from '@/lib/demo-data'

export async function GET(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: true,
          users: demoUsers,
          demoMode: true,
        },
        { status: 200 }
      )
    }

    await requireRoles(['admin'])

    const supabase = await createClient()

    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '10')
    const role = searchParams.get('role')
    const search = searchParams.get('search') || ''

    let query = supabase
      .from('users')
      .select('id, email, name, address, role, is_active, created_at', {
        count: 'exact',
      })

    if (role && role !== 'all') {
      query = query.eq('role', role)
    }

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,email.ilike.%${search}%,address.ilike.%${search}%`
      )
    }

    query = query.order('created_at', { ascending: false })

    const { data: users, count, error } = await query
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch users' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: users,
        total: count,
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
      { status: 200 }
    )
  } catch (error: any) {
    console.error('Error fetching users:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Forbidden' ? 403 : 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      const body = await request.json()
      const validation = userManagementSchema.safeParse(body)
      if (!validation.success) {
        return NextResponse.json(
          { error: validation.error.errors[0].message },
          { status: 400 }
        )
      }

      const { email, name, role } = validation.data
      return NextResponse.json(
        {
          success: true,
          message: 'User created successfully (demo mode)',
          data: { id: `demo-${Date.now()}`, email, name, role },
          demoMode: true,
        },
        { status: 201 }
      )
    }

    await requireRoles(['admin'])

    const body = await request.json()

    const validation = userManagementSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    const { email, password, name, address, role } = validation.data

    const supabase = await createClient()

    // Check if user already exists
    const { data: existingUser } = await supabase
      .from('users')
      .select('id')
      .eq('email', email)
      .single()

    if (existingUser) {
      return NextResponse.json(
        { error: 'Email already registered' },
        { status: 409 }
      )
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10)

    // Create user
    const { data: newUser, error } = await supabase
      .from('users')
      .insert({
        email,
        password_hash: hashedPassword,
        name,
        address,
        role,
      })
      .select('id, email, name, role')
      .single()

    if (error) {
      console.error('Error creating user:', error)
      return NextResponse.json(
        { error: 'Failed to create user' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        message: 'User created successfully',
        data: newUser,
      },
      { status: 201 }
    )
  } catch (error: any) {
    console.error('Error creating user:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Forbidden' ? 403 : 500 }
    )
  }
}
