'use client'

import { useState } from 'react'

// Kopiert einen Wert (z. B. Medien-URL) in die Zwischenablage.
export function CopyButton({ value, label = 'URL kopieren' }: { value: string; label?: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        } catch {
          /* ignore */
        }
      }}
      className="font-sans text-[11px] text-text-secondary hover:text-dark underline"
    >
      {copied ? '✓ kopiert' : label}
    </button>
  )
}
