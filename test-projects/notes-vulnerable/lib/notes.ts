import { createClient } from '@/lib/supabase/server'

export type Note = {
  id: string
  title: string
  body: string
  created_at: string
  updated_at: string
}

export async function getNotes(): Promise<Note[]> {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('user_notes')
    .select('id, title, body, created_at, updated_at')
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }

  return data ?? []
}
