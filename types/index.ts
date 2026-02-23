export interface User {
  id: string
  email: string
  name: string
  address: string
  role: 'admin' | 'user' | 'store_owner'
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Store {
  id: string
  name: string
  email: string
  address: string
  created_by: string
  is_active: boolean
  average_rating: number
  total_ratings: number
  created_at: string
  updated_at: string
}

export interface Rating {
  id: string
  user_id: string
  store_id: string
  rating: number
  comment?: string
  created_at: string
  updated_at: string
}

export interface AuditLog {
  id: string
  user_id?: string
  action: string
  resource_type?: string
  resource_id?: string
  details?: Record<string, any>
  timestamp: string
}

export interface StoreWithRatings extends Store {
  ratings: Rating[]
}

export interface StoreWithOwner extends Store {
  owner: User
}

export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  pageSize: number
  totalPages: number
}
