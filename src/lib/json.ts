// Hilfsfunktionen für die als JSON-String gespeicherten Felder (Tag-Listen,
// notesAvailable …). Hält die Serialisierung an einer Stelle und robust.

export function parseStringArray(value: string | null | undefined): string[] {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    if (Array.isArray(parsed)) return parsed.filter((v) => typeof v === 'string')
    return []
  } catch {
    return []
  }
}

export function parseObject<T extends Record<string, unknown>>(
  value: string | null | undefined,
  fallback: T,
): T {
  if (!value) return fallback
  try {
    const parsed = JSON.parse(value)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...fallback, ...(parsed as T) }
    }
    return fallback
  } catch {
    return fallback
  }
}

export function stringify(value: unknown): string {
  return JSON.stringify(value ?? null)
}

// Wandelt ein Komma-/Zeilen-getrenntes Textfeld in ein bereinigtes Array um.
export function textToArray(text: string | null | undefined): string[] {
  if (!text) return []
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean)
}
