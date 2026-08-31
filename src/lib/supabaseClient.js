import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!url || !anonKey) {
  // Don't throw at import time — lets the storefront render (with fallback
  // static data) even before Supabase is wired up, but warn loudly.
  console.warn(
    '[Realm] VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set. ' +
      'Orders will not sync until you add them to .env — see README.'
  )
}

export const supabase = createClient(url || 'https://placeholder.supabase.co', anonKey || 'placeholder')

export const isSupabaseConfigured = Boolean(url && anonKey)
