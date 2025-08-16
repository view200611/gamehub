import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://vvvjonmldlcxctxzqvao.supabase.co"
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2dmpvbm1sZGxjeGN0eHpxdmFvIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTUwOTU3OTMsImV4cCI6MjA3MDY3MTc5M30.YdOHYMtjB3924tEoBTzPccQSOa8Kdhh_9gawEtiAmt8"

const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZ2dmpvbm1sZGxjeGN0eHpxdmFvIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1NTA5NTc5MywiZXhwIjoyMDcwNjcxNzkzfQ.TyEzEh4PftlmGKeuIBqmZ7Cc4PiGpRX6Y6uJNaRsAtU"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})

export { createClient }

export type AuthError = {
  message: string
}

export type AuthResponse = {
  data?: any
  error?: AuthError
}
