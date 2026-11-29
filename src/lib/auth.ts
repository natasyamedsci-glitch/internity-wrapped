import { supabase } from './supabase'

let initializationPromise: Promise<any> | null = null

export async function initializeGuestSession() {
  if (initializationPromise) return initializationPromise

  initializationPromise = (async () => {
    try {
      const { data: { session }, error } =
        await supabase.auth.getSession()

      if (error) throw error
      if (session) return session

      const { data, error: signInError } =
        await supabase.auth.signInAnonymously()

      if (signInError) throw signInError

      return data.session
    } catch (error) {
      initializationPromise = null
      console.error('Guest authentication failed:', error)
      throw error
    }
  })()

  return initializationPromise
}