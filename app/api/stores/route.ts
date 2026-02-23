import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { demoStores } from '@/lib/demo-data'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '10')
    const search = searchParams.get('search') || ''
    const sortBy = searchParams.get('sortBy') || 'name'
    const sortOrder = searchParams.get('sortOrder') || 'asc'

    if (!isSupabaseConfigured()) {
      const normalizedSearch = search.toLowerCase()
      let filtered = demoStores.filter((store) => {
        if (!normalizedSearch) return true
        return (
          store.name.toLowerCase().includes(normalizedSearch) ||
          store.address.toLowerCase().includes(normalizedSearch)
        )
      })

      filtered = filtered.sort((a: any, b: any) => {
        const aValue = a[sortBy]
        const bValue = b[sortBy]
        if (aValue === bValue) return 0
        if (sortOrder === 'desc') return aValue > bValue ? -1 : 1
        return aValue > bValue ? 1 : -1
      })

      const start = (page - 1) * pageSize
      const paged = filtered.slice(start, start + pageSize)

      return NextResponse.json(
        {
          success: true,
          data: paged,
          total: filtered.length,
          page,
          pageSize,
          totalPages: Math.ceil(filtered.length / pageSize),
          demoMode: true,
        },
        { status: 200 }
      )
    }

    const supabase = await createClient()

    let query = supabase
      .from('stores')
      .select('*', { count: 'exact' })
      .eq('is_active', true)

    if (search) {
      query = query.or(
        `name.ilike.%${search}%,address.ilike.%${search}%`
      )
    }

    if (sortOrder === 'desc') {
      query = query.order(sortBy, { ascending: false })
    } else {
      query = query.order(sortBy, { ascending: true })
    }

    const { data: stores, count, error } = await query
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch stores' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: stores,
        total: count,
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching stores:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth()

    // Only store owners and admins can create stores
    if (!['store_owner', 'admin'].includes(user.role)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { name, email, address } = body

    if (!name || !email || !address) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    const { data: store, error } = await supabase
      .from('stores')
      .insert({
        name,
        email,
        address,
        created_by: user.id,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating store:', error)
      return NextResponse.json(
        { error: 'Failed to create store' },
        { status: 500 }
      )
    }

    // Log action
    await supabase.from('audit_log').insert({
      user_id: user.id,
      action: 'STORE_CREATED',
      resource_type: 'stores',
      resource_id: store.id,
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Store created successfully',
        data: store,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating store:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
