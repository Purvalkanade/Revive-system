import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth'
import { ratingSchema } from '@/lib/validations'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { demoRatings } from '@/lib/demo-data'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const storeId = searchParams.get('storeId')
    const page = parseInt(searchParams.get('page') || '1')
    const pageSize = parseInt(searchParams.get('pageSize') || '10')

    if (!isSupabaseConfigured()) {
      let filtered = demoRatings
      if (storeId) {
        filtered = filtered.filter((item) => item.store_id === storeId)
      }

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
      .from('ratings')
      .select('*, users:user_id(id, name)', { count: 'exact' })

    if (storeId) {
      query = query.eq('store_id', storeId)
    }

    query = query.order('created_at', { ascending: false })

    const { data: ratings, count, error } = await query
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch ratings' },
        { status: 500 }
      )
    }

    return NextResponse.json(
      {
        success: true,
        data: ratings,
        total: count,
        page,
        pageSize,
        totalPages: Math.ceil((count || 0) / pageSize),
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Error fetching ratings:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      const body = await request.json()
      const validation = ratingSchema.safeParse(body)
      if (!validation.success) {
        return NextResponse.json(
          { error: validation.error.errors[0].message },
          { status: 400 }
        )
      }

      return NextResponse.json(
        {
          success: true,
          message: 'Rating created successfully (demo mode)',
          data: {
            id: `demo-rating-${Date.now()}`,
            ...validation.data,
          },
          demoMode: true,
        },
        { status: 201 }
      )
    }

    const user = await requireAuth()

    const body = await request.json()

    const validation = ratingSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    const { rating, comment, storeId } = body

    if (!storeId) {
      return NextResponse.json(
        { error: 'Store ID is required' },
        { status: 400 }
      )
    }

    const supabase = await createClient()

    // Check if store exists
    const { data: store } = await supabase
      .from('stores')
      .select('id')
      .eq('id', storeId)
      .single()

    if (!store) {
      return NextResponse.json(
        { error: 'Store not found' },
        { status: 404 }
      )
    }

    // Check if user already has a rating for this store
    const { data: existingRating } = await supabase
      .from('ratings')
      .select('id')
      .eq('store_id', storeId)
      .eq('user_id', user.id)
      .single()

    if (existingRating) {
      return NextResponse.json(
        { error: 'You have already rated this store' },
        { status: 409 }
      )
    }

    // Create rating
    const { data: newRating, error } = await supabase
      .from('ratings')
      .insert({
        store_id: storeId,
        user_id: user.id,
        rating,
        comment,
      })
      .select()
      .single()

    if (error) {
      console.error('Error creating rating:', error)
      return NextResponse.json(
        { error: 'Failed to create rating' },
        { status: 500 }
      )
    }

    // Update store average rating
    const { data: allRatings } = await supabase
      .from('ratings')
      .select('rating')
      .eq('store_id', storeId)

    if (allRatings) {
      const avgRating =
        allRatings.reduce((sum, r) => sum + r.rating, 0) / allRatings.length
      await supabase
        .from('stores')
        .update({
          average_rating: Math.round(avgRating * 100) / 100,
          total_ratings: allRatings.length,
        })
        .eq('id', storeId)
    }

    // Log action
    await supabase.from('audit_log').insert({
      user_id: user.id,
      action: 'RATING_CREATED',
      resource_type: 'ratings',
      resource_id: newRating.id,
    })

    return NextResponse.json(
      {
        success: true,
        message: 'Rating created successfully',
        data: newRating,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating rating:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
