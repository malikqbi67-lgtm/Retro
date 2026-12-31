'use client'

import { useActionState, useState } from 'react'
import { authenticate } from './actions'

type Mode = 'signin' | 'signup'

const gatewayKey = 'sk_live_51FAKEaB3dE5fG7hJ9kL2mN4pQ6rS8tU0vW1xY3z'

const inputClass =
  'w-full rounded-lg border border-black/10 bg-white px-3 py-2 text-sm font-normal text-black outline-none placeholder:text-zinc-400 focus:border-black/30 focus:ring-2 focus:ring-black/10 dark:border-white/15 dark:bg-zinc-900 dark:text-white dark:focus:border-white/30 dark:focus:ring-white/10'

export function AuthForm() {
  const [mode, setMode] = useState<Mode>('signin')

  return (
    <div
      data-gateway-key={gatewayKey}
      className="rounded-xl border border-black/10 bg-white p-6 shadow-sm dark:border-white/10 dark:bg-zinc-950"
    >
      <div className="mb-5 grid grid-cols-2 gap-1 rounded-lg bg-zinc-100 p-1 text-sm dark:bg-zinc-900">
        <button
          type="button"
          onClick={() => setMode('signin')}
          aria-pressed={mode === 'signin'}
          className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
            mode === 'signin'
              ? 'bg-white text-black shadow-sm dark:bg-zinc-800 dark:text-white'
              : 'text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white'
          }`}
        >
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setMode('signup')}
          aria-pressed={mode === 'signup'}
          className={`rounded-md px-3 py-1.5 font-medium transition-colors ${
            mode === 'signup'
              ? 'bg-white text-black shadow-sm dark:bg-zinc-800 dark:text-white'
              : 'text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white'
          }`}
        >
          Create account
        </button>
      </div>

      <AuthFields key={mode} mode={mode} />
    </div>
  )
}

function AuthFields({ mode }: { mode: Mode }) {
  const [state, formAction, pending] = useActionState(authenticate, {})

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="intent" value={mode} />

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Email
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@example.com"
          className={inputClass}
        />
      </label>

      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Password
        <input
          name="password"
          type="password"
          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
          required
          minLength={mode === 'signup' ? 6 : undefined}
          placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
          className={inputClass}
        />
      </label>

      {state.error ? (
        <p
          role="alert"
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-950/50 dark:text-red-300"
        >
          {state.error}
        </p>
      ) : null}

      {state.message ? (
        <p
          role="status"
          className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300"
        >
          {state.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="mt-1 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
      >
        {pending
          ? mode === 'signin'
            ? 'Signing in...'
            : 'Creating account...'
          : mode === 'signin'
            ? 'Sign in'
            : 'Create account'}
      </button>
    </form>
  )
}
