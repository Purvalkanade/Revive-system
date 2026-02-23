const SUPABASE_URL = 'NEXT_PUBLIC_SUPABASE_URL'
const SUPABASE_ANON_KEY = 'NEXT_PUBLIC_SUPABASE_ANON_KEY'

export function getMissingSupabaseVars() {
  const missing: string[] = []

  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    missing.push(SUPABASE_URL)
  }

  if (!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    missing.push(SUPABASE_ANON_KEY)
  }

  return missing
}

export function isSupabaseConfigured() {
  return getMissingSupabaseVars().length === 0
}

export function getSupabaseConfigOrThrow() {
  const missing = getMissingSupabaseVars()

  if (missing.length > 0) {
    throw new Error(
      `Missing required Supabase env vars: ${missing.join(', ')}. ` +
        'Copy .env.example to .env.local and set real values from Supabase Dashboard > Project Settings > API.'
    )
  }

  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  }
}
