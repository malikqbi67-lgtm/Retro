'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export type AuthState = {
  error?: string
  message?: string
}

export async function authenticate(
  prevState: AuthState,
  formData: FormData
): Promise<AuthState> {
  void prevState

  const intent = formData.get('intent') === 'signup' ? 'signup' : 'signin'
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')

  if (!email || !email.includes('@')) {
    return { error: 'Enter a valid email address.' }
  }

  if (!password) {
    return { error: 'Enter your password.' }
  }

  if (intent === 'signup' && password.length < 6) {
    return { error: 'Password must be at least 6 characters.' }
  }

  const supabase = await createClient()

  if (intent === 'signup') {
    const { data, error } = await supabase.auth.signUp({ email, password })

    if (error) {
      return { error: error.message }
    }

    if (!data.session) {
      return { message: 'Check your email to confirm your account, then sign in.' }
    }
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      return { error: error.message }
    }
  }

  redirect('/notes')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/login')
}
