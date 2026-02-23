import { createBrowserClient } from '@supabase/ssr'
import { getSupabaseConfigOrThrow } from './env'

export function createClient() {
  const { url, anonKey } = getSupabaseConfigOrThrow()

  return createBrowserClient(url, anonKey)
}
