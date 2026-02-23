import { createClient } from '@/lib/supabase/server'
import { isSupabaseConfigured } from '@/lib/supabase/env'
import { demoRatings, demoStores } from '@/lib/demo-data'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const storeId = params.id

    if (!isSupabaseConfigured()) {
      const store = demoStores.find((item) => item.id === storeId)
      if (!store) {
        return NextResponse.json({ error: 'Store not found' }, { status: 404 })
      }

      const ratings = demoRatings.filter((rating) => rating.store_id === storeId)
      const totalReviews = ratings.length
      const averageRating =
        totalReviews > 0
          ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / totalReviews
          : 0

      return NextResponse.json(
        {
          store: {
            ...store,
            average_rating: Number(averageRating.toFixed(1)),
            total_reviews: totalReviews,
          },
          demoMode: true,
        },
        { status: 200 }
      )
    }

    const supabase = await createClient()

    const { data: store, error } = await supabase
      .from('stores')
      .select('*')
      .eq('id', storeId)
      .single()

    if (error || !store) {
      return NextResponse.json({ error: 'Store not found' }, { status: 404 })
    }

    return NextResponse.json({ store }, { status: 200 })
  } catch (error) {
    console.error('Error fetching store:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
