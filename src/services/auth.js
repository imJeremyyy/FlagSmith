import { supabase, configured } from '../lib/supabase.js'
import { S, emit } from '../state/store.js'

export async function initAuth() {
  if (!configured) return
  const { data } = await supabase.auth.getSession()
  S.user = data.session?.user ?? null
  supabase.auth.onAuthStateChange((_evt, session) => {
    const u = session?.user ?? null
    if (u?.id !== S.user?.id) { S.user = u; emit('auth') }
  })
}
export const signUp = (email, password) => supabase.auth.signUp({ email, password })
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })
export const signOut = () => supabase.auth.signOut()
