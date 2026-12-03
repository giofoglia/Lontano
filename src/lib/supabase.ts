import { createClient } from '@supabase/supabase-js'

// Public by design: the publishable key only allows what the database access rules permit.
export const SUPABASE_URL = 'https://phspllwuzruwhuwwkqhn.supabase.co'
const SUPABASE_KEY = 'sb_publishable_ZcH8MlhMYuNn9njSsn7vvQ_9bJLlPVS'

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false },
})
