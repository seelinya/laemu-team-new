'use client'

import { useFormStatus } from 'react-dom'

// Submit-Button mit Pending-Status für Server-Action-Formulare.
export function SubmitButton({
  children = 'Speichern',
  className = 'btn-primary',
  pendingLabel = 'Speichern…',
}: {
  children?: React.ReactNode
  className?: string
  pendingLabel?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button type="submit" disabled={pending} className={className}>
      {pending ? pendingLabel : children}
    </button>
  )
}

// Lösch-Button mit Sicherheitsabfrage; wird in einem <form action={...}> genutzt.
export function DeleteButton({
  label = 'Löschen',
  confirm = 'Wirklich unwiderruflich löschen?',
  className = 'btn-danger',
}: {
  label?: string
  confirm?: string
  className?: string
}) {
  const { pending } = useFormStatus()
  return (
    <button
      type="submit"
      disabled={pending}
      className={className}
      onClick={(e) => {
        if (!window.confirm(confirm)) e.preventDefault()
      }}
    >
      {pending ? '…' : label}
    </button>
  )
}
