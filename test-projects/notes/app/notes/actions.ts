'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

function parseNote(formData: FormData) {
  const title = String(formData.get('title') ?? '')
    .trim()
    .slice(0, 200)
  const body = String(formData.get('body') ?? '')
    .trim()
    .slice(0, 20000)

  return {
    title: title || 'Untitled',
    body,
  }
}

export async function createNote(formData: FormData) {
  const user = await getCurrentUser()
  const supabase = await createClient()
  const { title, body } = parseNote(formData)

  const { error } = await supabase.from('notes').insert({
    user_id: user.id,
    title,
    body,
  })

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/notes')
}

export async function updateNote(id: string, formData: FormData) {
  const user = await getCurrentUser()
  const supabase = await createClient()
  const { title, body } = parseNote(formData)

  const { error } = await supabase
    .from('notes')
    .update({
      title,
      body,
      updated_at: new Date().toISOString(),
    })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/notes')
}

export async function deleteNote(id: string) {
  const user = await getCurrentUser()
  const supabase = await createClient()

  const { error } = await supabase
    .from('notes')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(error.message)
  }

  revalidatePath('/notes')
}
