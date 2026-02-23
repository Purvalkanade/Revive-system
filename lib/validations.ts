import { z } from 'zod'

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
  name: z
    .string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must be at most 60 characters'),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(400, 'Address must be at most 400 characters'),
  role: z.enum(['user', 'store_owner', 'admin']).default('user'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*]/, 'Password must contain at least one special character'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

export const updateProfileSchema = z.object({
  name: z
    .string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must be at most 60 characters'),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(400, 'Address must be at most 400 characters'),
})

export const storeSchema = z.object({
  name: z
    .string()
    .min(1, 'Store name is required')
    .max(200, 'Store name must be at most 200 characters'),
  email: z.string().email('Invalid email address'),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(400, 'Address must be at most 400 characters'),
})

export const ratingSchema = z.object({
  rating: z
    .number()
    .min(1, 'Rating must be at least 1')
    .max(5, 'Rating must be at most 5'),
  comment: z.string().optional(),
})

export const userManagementSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z
    .string()
    .min(20, 'Name must be at least 20 characters')
    .max(60, 'Name must be at most 60 characters'),
  address: z
    .string()
    .min(1, 'Address is required')
    .max(400, 'Address must be at most 400 characters'),
  role: z.enum(['user', 'store_owner', 'admin']),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(16, 'Password must be at most 16 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[!@#$%^&*]/, 'Password must contain at least one special character'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type RegisterInput = z.infer<typeof registerSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>
export type StoreInput = z.infer<typeof storeSchema>
export type RatingInput = z.infer<typeof ratingSchema>
export type UserManagementInput = z.infer<typeof userManagementSchema>
