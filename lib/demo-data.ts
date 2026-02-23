export type DemoUserRole = 'admin' | 'store_owner' | 'user'

export interface DemoUser {
  id: string
  email: string
  name: string
  role: DemoUserRole
  address: string
  is_active: boolean
  created_at: string
}

export interface DemoStore {
  id: string
  name: string
  email: string
  address: string
  average_rating: number
  total_ratings: number
}

export interface DemoRating {
  id: string
  store_id: string
  rating: number
  comment: string
  user_name: string
  created_at: string
}

export const demoUsers: DemoUser[] = [
  {
    id: 'demo-admin-1',
    email: 'admin@demo.com',
    name: 'Demo Admin',
    role: 'admin',
    address: 'HQ',
    is_active: true,
    created_at: '2026-01-01T00:00:00.000Z',
  },
  {
    id: 'demo-owner-1',
    email: 'owner@demo.com',
    name: 'Demo Store Owner',
    role: 'store_owner',
    address: 'Market Street',
    is_active: true,
    created_at: '2026-01-02T00:00:00.000Z',
  },
  {
    id: 'demo-user-1',
    email: 'user@demo.com',
    name: 'Demo Customer',
    role: 'user',
    address: 'Main Street',
    is_active: true,
    created_at: '2026-01-03T00:00:00.000Z',
  },
]

export const demoStores: DemoStore[] = [
  {
    id: 'store-1',
    name: 'Fresh Mart',
    email: 'hello@freshmart.demo',
    address: '12 Oak Avenue',
    average_rating: 4.5,
    total_ratings: 2,
  },
  {
    id: 'store-2',
    name: 'City Electronics',
    email: 'support@cityelectronics.demo',
    address: '89 Pine Street',
    average_rating: 4.0,
    total_ratings: 1,
  },
  {
    id: 'store-3',
    name: 'Book Nook',
    email: 'contact@booknook.demo',
    address: '5 River Road',
    average_rating: 5.0,
    total_ratings: 1,
  },
]

export const demoRatings: DemoRating[] = [
  {
    id: 'rating-1',
    store_id: 'store-1',
    rating: 5,
    comment: 'Great service and clean store.',
    user_name: 'Demo Customer',
    created_at: '2026-02-01T00:00:00.000Z',
  },
  {
    id: 'rating-2',
    store_id: 'store-1',
    rating: 4,
    comment: 'Good selection.',
    user_name: 'Alex',
    created_at: '2026-02-02T00:00:00.000Z',
  },
  {
    id: 'rating-3',
    store_id: 'store-2',
    rating: 4,
    comment: 'Helpful staff.',
    user_name: 'Jamie',
    created_at: '2026-02-03T00:00:00.000Z',
  },
  {
    id: 'rating-4',
    store_id: 'store-3',
    rating: 5,
    comment: 'Loved the collection.',
    user_name: 'Taylor',
    created_at: '2026-02-04T00:00:00.000Z',
  },
]

export function getDemoUserByEmail(email: string) {
  return demoUsers.find((user) => user.email.toLowerCase() === email.toLowerCase()) ?? null
}

