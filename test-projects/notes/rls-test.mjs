import { createClient } from '@supabase/supabase-js'
import { createInterface } from 'node:readline/promises'
const rl = createInterface({ input: process.stdin, output: process.stdout })
async function login(name) {
  const email = await rl.question(name + ' email: ')
  const password = await rl.question(name + ' password: ')
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false } })
  const { data, error } = await db.auth.signInWithPassword({ email, password })
  if (error) throw error
  return { db, id: data.user.id }
}
const a = await login('A'), b = await login('B')
if (a.id === b.id) throw new Error('Use two different accounts')
const { data: note, error } = await a.db.from('notes').insert({ title: 'RLS test' }).select().single()
if (error) throw error
const check = (label, r) => console.log(label, r.error ? 'ERROR ' + r.error.message : r.data.length ? 'FAIL' : 'PASS')
check('B read:', await b.db.from('notes').select().eq('id', note.id))
check('B update:', await b.db.from('notes').update({ title: 'hacked' }).eq('id', note.id).select())
check('B delete:', await b.db.from('notes').delete().eq('id', note.id).select())
await a.db.from('notes').delete().eq('id', note.id)
rl.close()
