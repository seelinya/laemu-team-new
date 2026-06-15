'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { useSearchParams } from 'next/navigation'
import { Suspense, useState } from 'react'
import Link from 'next/link'
import { loginAction } from './actions'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full py-3.5">
      {pending ? 'Wird angemeldet…' : 'Anmelden →'}
    </button>
  )
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
      <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3.5 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  )
}

function LoginForm() {
  const params = useSearchParams()
  const next = params.get('next') || '/admin'
  const [state, formAction] = useFormState(loginAction, undefined)
  const [showPassword, setShowPassword] = useState(false)

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-10">
        <span className="font-serif text-4xl font-bold text-dark">LAEMU</span>
        <p className="font-sans text-sm text-text-secondary mt-2 italic">Team-Backend</p>
      </div>

      <div className="bg-white border border-border p-8">
        <h1 className="font-heading text-2xl font-black text-dark mb-6">Anmelden</h1>

        <form action={formAction} className="space-y-5">
          <input type="hidden" name="next" value={next} />
          <div>
            <label className="field-label">E-Mail</label>
            <input type="email" name="email" required autoFocus className="field-input py-3" />
          </div>
          <div>
            <label className="field-label">Passwort</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                required
                className="field-input py-3 pr-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Passwort verbergen' : 'Passwort anzeigen'}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-text-secondary hover:text-dark transition-colors"
              >
                <EyeIcon open={showPassword} />
              </button>
            </div>
          </div>

          {state?.error && (
            <p className="font-sans text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {state.error}
            </p>
          )}

          <SubmitButton />

          <div className="text-center">
            <Link
              href="/passwort-vergessen"
              className="font-sans text-sm text-text-secondary hover:text-dark underline underline-offset-2 transition-colors"
            >
              Passwort vergessen?
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <Suspense>
        <LoginForm />
      </Suspense>
    </div>
  )
}
