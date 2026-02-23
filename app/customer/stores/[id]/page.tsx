'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'

interface Rating {
  id: string
  rating: number
  comment: string
  user_name: string
  created_at: string
}

interface Store {
  id: string
  name: string
  email: string
  address: string
  average_rating: number
  total_reviews: number
}

export default function StoreDetailPage() {
  const params = useParams()
  const router = useRouter()
  const storeId = params.id as string

  const [store, setStore] = useState<Store | null>(null)
  const [ratings, setRatings] = useState<Rating[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Form states
  const [rating, setRating] = useState<string>('5')
  const [comment, setComment] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)

  useEffect(() => {
    fetchStore()
    fetchRatings()
  }, [storeId])

  const fetchStore = async () => {
    try {
      const response = await fetch(`/api/stores/${storeId}`)
      if (response.ok) {
        const data = await response.json()
        setStore(data.store)
      }
    } catch (error) {
      console.error('Error fetching store:', error)
    }
  }

  const fetchRatings = async () => {
    setIsLoading(true)
    try {
      const response = await fetch(`/api/stores/${storeId}/ratings`)
      if (response.ok) {
        const data = await response.json()
        setRatings(data.ratings || [])
      }
    } catch (error) {
      console.error('Error fetching ratings:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmitRating = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const user = localStorage.getItem('user')
      if (!user) {
        router.push('/auth/login')
        return
      }

      const response = await fetch(`/api/stores/${storeId}/ratings`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rating: parseInt(rating),
          comment,
        }),
      })

      if (response.ok) {
        setRating('5')
        setComment('')
        fetchStore()
        fetchRatings()
      } else {
        const data = await response.json()
        setSubmitError(data.error || 'Failed to submit rating')
      }
    } catch (error) {
      setSubmitError('An error occurred')
      console.error('Error submitting rating:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const getRatingColor = (ratingValue: number) => {
    if (ratingValue >= 4.5) return 'bg-green-500/20 text-green-700'
    if (ratingValue >= 3.5) return 'bg-blue-500/20 text-blue-700'
    if (ratingValue >= 2.5) return 'bg-yellow-500/20 text-yellow-700'
    return 'bg-red-500/20 text-red-700'
  }

  if (!store) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Store Header */}
      <div className="space-y-4">
        <h1 className="text-4xl font-bold">{store.name}</h1>
        <div className="flex flex-wrap gap-4">
          <div
            className={`px-4 py-2 rounded-lg text-xl font-bold ${getRatingColor(
              store.average_rating
            )}`}
          >
            {store.average_rating.toFixed(1)} / 5.0
          </div>
          <Badge variant="outline" className="px-4 py-2">
            {store.total_reviews} reviews
          </Badge>
        </div>
        <div className="space-y-1">
          <p className="text-muted-foreground">
            <strong>Email:</strong> {store.email}
          </p>
          <p className="text-muted-foreground">
            <strong>Address:</strong> {store.address}
          </p>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Rating Form */}
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Leave a Review</CardTitle>
              <CardDescription>Share your experience</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmitRating} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="rating">Rating</Label>
                  <Select value={rating} onValueChange={setRating}>
                    <SelectTrigger id="rating">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="5">5 - Excellent</SelectItem>
                      <SelectItem value="4">4 - Good</SelectItem>
                      <SelectItem value="3">3 - Average</SelectItem>
                      <SelectItem value="2">2 - Poor</SelectItem>
                      <SelectItem value="1">1 - Very Bad</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="comment">Comment (Optional)</Label>
                  <Textarea
                    id="comment"
                    placeholder="Share your experience with this store..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    rows={4}
                  />
                </div>

                {submitError && (
                  <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
                    {submitError}
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Review'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>

        {/* Reviews List */}
        <div className="md:col-span-2 space-y-4">
          <h2 className="text-2xl font-bold">Reviews</h2>

          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">Loading reviews...</p>
            </div>
          ) : ratings.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <p className="text-muted-foreground">No reviews yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {ratings.map((r) => (
                <Card key={r.id}>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="font-semibold">{r.user_name}</p>
                        <p className="text-sm text-muted-foreground">
                          {new Date(r.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className={`px-3 py-1 rounded-full font-semibold text-sm ${getRatingColor(r.rating)}`}>
                        {r.rating}/5
                      </div>
                    </div>
                    {r.comment && (
                      <p className="text-muted-foreground">{r.comment}</p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
