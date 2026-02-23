'use client'

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useState, useEffect } from 'react'

interface MyReview {
  id: string
  store_id: string
  store_name: string
  rating: number
  comment: string
  created_at: string
}

export default function MyReviewsPage() {
  const [reviews, setReviews] = useState<MyReview[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchMyReviews()
  }, [])

  const fetchMyReviews = async () => {
    setIsLoading(true)
    try {
      const response = await fetch('/api/customer/my-reviews')
      if (response.ok) {
        const data = await response.json()
        setReviews(data.reviews || [])
      }
    } catch (error) {
      console.error('Error fetching reviews:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return

    try {
      const response = await fetch(`/api/customer/my-reviews/${reviewId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        fetchMyReviews()
      }
    } catch (error) {
      console.error('Error deleting review:', error)
    }
  }

  const getRatingColor = (rating: number) => {
    if (rating >= 4.5) return 'bg-green-500/20 text-green-700'
    if (rating >= 3.5) return 'bg-blue-500/20 text-blue-700'
    if (rating >= 2.5) return 'bg-yellow-500/20 text-yellow-700'
    return 'bg-red-500/20 text-red-700'
  }

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">My Reviews</h1>
        <p className="text-muted-foreground">
          Manage your store reviews and ratings
        </p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      ) : reviews.length === 0 ? (
        <Card>
          <CardContent className="flex items-center justify-center py-12">
            <p className="text-muted-foreground">You haven't written any reviews yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {reviews.map((review) => (
            <Card key={review.id}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <CardTitle>{review.store_name}</CardTitle>
                    <CardDescription>
                      {new Date(review.created_at).toLocaleDateString()}
                    </CardDescription>
                  </div>
                  <div
                    className={`px-3 py-1 rounded-full font-semibold ${getRatingColor(
                      review.rating
                    )}`}
                  >
                    {review.rating}/5
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {review.comment && (
                  <p className="text-muted-foreground">{review.comment}</p>
                )}
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      handleDeleteReview(review.id)
                    }
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
