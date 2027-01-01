import { getCurrentUser } from '@/lib/auth'
import { createClient } from '@/lib/supabase/server'

export type Note = {
  id: string
  title: string
  body: string
  created_at: string
  updated_at: string
}

export async function getNotes(): Promise<Note[]> {
  const user = await getCurrentUser()
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('notes')
    .select('id, title, body, created_at, updated_at')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}

export async function searchNotes(query: string): Promise<Note[]> {
  const supabase = await createClient()

  const { data, error } = await supabase.rpc('search_notes', {
    search_query: query,
  })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}
