import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

// False while .env still contains the "FILL THIS WITH ''" placeholders.
export const configured = Boolean(url && key) && !/FILL THIS/i.test(url + key)
export const supabase = configured ? createClient(url, key) : null
