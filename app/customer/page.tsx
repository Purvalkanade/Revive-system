'use client'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import Link from 'next/link'
import { useEffect, useState } from 'react'

interface Store {
  id: string
  name: string
  email: string
  address: string
  average_rating: number
  total_ratings: number
}

export default function CustomerDashboard() {
  const [stores, setStores] = useState<Store[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [user, setUser] = useState<any>(null)

  useEffect(() => {
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      setUser(JSON.parse(storedUser))
    } else {
      window.location.href = '/auth/login'
    }
  }, [])

  useEffect(() => {
    fetchStores()
  }, [search])

  const fetchStores = async () => {
    try {
      setIsLoading(true)
      const response = await fetch(
        `/api/stores?search=${encodeURIComponent(search)}`
      )
      const data = await response.json()
      setStores(data.data || [])
    } catch (error) {
      console.error('Error fetching stores:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('user')
    window.location.href = '/auth/login'
  }

  if (!user) return null

  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-muted-foreground/20 bg-background/95 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-sm">SR</span>
              </div>
              <h1 className="text-xl font-bold text-foreground">Store Ratings</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground">
                {user.name}
              </span>
              <Button variant="outline" size="sm" onClick={handleLogout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h2 className="text-3xl font-bold text-foreground">Browse Stores</h2>
            <p className="text-muted-foreground">
              Search and discover stores to rate and review
            </p>
          </div>

          {/* Search */}
          <div className="flex gap-4">
            <Input
              placeholder="Search stores by name or address..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-md"
            />
          </div>

          {/* Stores Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {isLoading ? (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">Loading stores...</p>
              </div>
            ) : stores.length === 0 ? (
              <div className="col-span-full text-center py-12">
                <p className="text-muted-foreground">No stores found</p>
              </div>
            ) : (
              stores.map((store) => (
                <Link key={store.id} href={`/customer/stores/${store.id}`}>
                  <Card className="h-full hover:shadow-lg transition-shadow cursor-pointer">
                    <CardHeader>
                      <CardTitle className="line-clamp-2">
                        {store.name}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {store.address}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Average Rating
                          </span>
                          <span className="text-lg font-semibold">
                            {store.average_rating.toFixed(1)} ⭐
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-muted-foreground">
                            Total Ratings
                          </span>
                          <span className="text-sm font-medium">
                            {store.total_ratings}
                          </span>
                        </div>
                      </div>
                      <Button className="w-full">View Store</Button>
                    </CardContent>
                  </Card>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
