import type { Metadata } from 'next'
import { Suspense } from 'react'
import { signOut } from '@/app/login/actions'
import { getCurrentUser } from '@/lib/auth'
import { getNotes, searchNotes, type Note } from '@/lib/notes'
import { createNote, deleteNote, updateNote } from './actions'

export const metadata: Metadata = {
  title: 'Your notes',
}

const inputClass =
  'w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm text-black outline-none placeholder:text-zinc-400 focus:border-black/30 focus:ring-2 focus:ring-black/10 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:focus:border-white/30 dark:focus:ring-white/10'

export default function NotesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  return (
    <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-10">
      <Suspense
        fallback={
          <p className="text-sm text-zinc-500">Loading your notes...</p>
        }
      >
        <Notes searchParams={searchParams} />
      </Suspense>
    </main>
  )
}

async function Notes({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams
  const query = typeof q === 'string' ? q.trim() : ''
  const user = await getCurrentUser()
  const notes = query ? await searchNotes(query) : await getNotes()

  return (
    <>
      <header className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight">Your notes</h1>
          <p className="mt-1 truncate text-sm text-zinc-600 dark:text-zinc-400">
            {user.email}
          </p>
        </div>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-white/15 dark:hover:bg-zinc-900"
          >
            Sign out
          </button>
        </form>
      </header>

      <form
        action="/notes"
        method="get"
        className="flex items-center gap-2"
      >
        <input
          type="search"
          name="q"
          defaultValue={query}
          placeholder="Search notes"
          aria-label="Search notes"
          className={inputClass}
        />
        <button
          type="submit"
          className="shrink-0 rounded-lg border border-black/10 px-3 py-2 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-white/15 dark:hover:bg-zinc-900"
        >
          Search
        </button>
      </form>

      <section className="rounded-xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-950">
        <h2 className="text-sm font-semibold">New note</h2>
        <form action={createNote} className="mt-3 flex flex-col gap-3">
          <input
            name="title"
            required
            maxLength={200}
            placeholder="Title"
            aria-label="Title"
            className={inputClass}
          />
          <textarea
            name="body"
            rows={3}
            maxLength={20000}
            placeholder="Write something..."
            aria-label="Note body"
            className={`${inputClass} resize-y`}
          />
          <button
            type="submit"
            className="self-start rounded-lg bg-black px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
          >
            Add note
          </button>
        </form>
      </section>

      {notes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-black/15 px-4 py-10 text-center text-sm text-zinc-500 dark:border-white/15">
          No notes yet. Create your first one above.
        </p>
      ) : (
        <ul className="flex flex-col gap-4">
          {notes.map((note) => (
            <li key={note.id}>
              <NoteCard note={note} />
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function NoteCard({ note }: { note: Note }) {
  return (
    <article className="rounded-xl border border-black/10 bg-white p-5 shadow-sm dark:border-white/10 dark:bg-zinc-950">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="break-words font-medium">{note.title}</h2>
          <p className="mt-1 text-xs text-zinc-500">
            {new Date(note.created_at).toLocaleString()}
          </p>
        </div>
        <form action={deleteNote.bind(null, note.id)}>
          <button
            type="submit"
            className="rounded-md px-2 py-1 text-xs font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            Delete
          </button>
        </form>
      </div>

      {note.body ? (
        <p className="mt-3 whitespace-pre-wrap break-words text-sm text-zinc-700 dark:text-zinc-300">
          {note.body}
        </p>
      ) : null}

      <details className="mt-4">
        <summary className="cursor-pointer select-none text-sm font-medium text-zinc-600 transition-colors hover:text-black dark:text-zinc-400 dark:hover:text-white">
          Edit
        </summary>
        <form
          action={updateNote.bind(null, note.id)}
          className="mt-3 flex flex-col gap-3"
        >
          <input
            name="title"
            defaultValue={note.title}
            required
            maxLength={200}
            aria-label="Title"
            className={inputClass}
          />
          <textarea
            name="body"
            defaultValue={note.body}
            rows={3}
            maxLength={20000}
            aria-label="Note body"
            className={`${inputClass} resize-y`}
          />
          <button
            type="submit"
            className="self-start rounded-lg border border-black/10 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-zinc-100 dark:border-white/15 dark:hover:bg-zinc-900"
          >
            Save
          </button>
        </form>
      </details>
    </article>
  )
}
