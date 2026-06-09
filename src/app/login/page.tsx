'use client'

import { useFormState, useFormStatus } from 'react-dom'
import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'
import { loginAction } from './actions'

function SubmitButton() {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className="btn-primary w-full py-3.5">
      {pending ? 'Wird angemeldet…' : 'Anmelden →'}
    </button>
  )
}

function LoginForm() {
  const params = useSearchParams()
  const next = params.get('next') || '/admin'
  const [state, formAction] = useFormState(loginAction, undefined)

  return (
    <div className="w-full max-w-md">
      <div className="text-center mb-10">
        <span className="font-serif text-4xl font-bold text-dark">LAEMU</span>
        <p className="font-sans text-sm text-text-secondary mt-2 italic">Team-Backend</p>
      </div>

      <div className="bg-accent-gold/10 border border-accent-gold/30 rounded-sm px-4 py-3 mb-6">
        <p className="font-sans text-xs text-accent-gold font-medium">
          Interner Bereich für das LAEMU-Team. Bitte mit deinem Team-Konto anmelden.
        </p>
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
            <input type="password" name="password" required className="field-input py-3" />
          </div>

          {state?.error && (
            <p className="font-sans text-sm text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {state.error}
            </p>
          )}

          <SubmitButton />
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
