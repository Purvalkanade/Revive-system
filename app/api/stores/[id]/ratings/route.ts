import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { demoRatings } from '@/lib/demo-data'
import { ratingSchema } from '@/lib/validations'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = params.id

    if (!isSupabaseConfigured()) {
      const ratings = demoRatings
        .filter((rating) => rating.store_id === storeId)
        .map((rating) => ({
          id: rating.id,
          rating: rating.rating,
          comment: rating.comment,
          user_name: rating.user_name,
          created_at: rating.created_at,
        }))

      return NextResponse.json({ ratings, demoMode: true }, { status: 200 })
    }

    const supabase = await createClient()

    const { data: ratings, error } = await supabase
      .from('ratings')
      .select(`
        id,
        rating,
        comment,
        created_at,
        users(name)
      `)
      .eq('store_id', storeId)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch ratings' },
        { status: 500 }
      )
    }

    const formattedRatings = ratings.map((r: any) => ({
      id: r.id,
      rating: r.rating,
      comment: r.comment,
      user_name: r.users?.name || 'Anonymous',
      created_at: r.created_at,
    }))

    return NextResponse.json(
      { ratings: formattedRatings },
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

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()

    // Validate input
    const validation = ratingSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: validation.error.errors[0].message },
        { status: 400 }
      )
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          success: true,
          message: 'Rating submitted successfully (demo mode)',
          data: {
            id: `demo-rating-${Date.now()}`,
            store_id: params.id,
            rating: validation.data.rating,
            comment: validation.data.comment || null,
          },
        },
        { status: 201 }
      )
    }

    const supabase = await createClient()
    const storeId = params.id

    // Get current user from localStorage (client-side context)
    // In production, you'd get this from JWT token
    const { rating, comment } = validation.data

    // For now, we'll need to get user_id from a header or session
    const authHeader = request.headers.get('authorization')
    if (!authHeader) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    // Insert rating
    const { data: newRating, error } = await supabase
      .from('ratings')
      .insert({
        store_id: storeId,
        rating,
        comment: comment || null,
        user_id: 'placeholder', // This will be replaced with actual user_id from session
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

    return NextResponse.json(
      {
        success: true,
        message: 'Rating submitted successfully',
        data: newRating,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error submitting rating:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
