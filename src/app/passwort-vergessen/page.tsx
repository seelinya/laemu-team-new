import Link from 'next/link'

export const metadata = { title: 'Passwort vergessen — LAEMU Team-Backend' }

export default function PasswortVergessenPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-10">
          <span className="font-serif text-4xl font-bold text-dark">LAEMU</span>
          <p className="font-sans text-sm text-text-secondary mt-2 italic">Team-Backend</p>
        </div>

        <div className="bg-white border border-border p-8">
          <h1 className="font-heading text-2xl font-black text-dark mb-4">Passwort vergessen?</h1>

          <p className="font-sans text-sm text-text-secondary leading-relaxed mb-3">
            Team-Konten werden von einer Administratorin oder einem Administrator
            verwaltet. Wende dich an dein Team, um dein Passwort zurücksetzen zu
            lassen.
          </p>
          <p className="font-sans text-sm text-text-secondary leading-relaxed mb-6">
            Schreib dazu kurz an{' '}
            <a
              href="mailto:admin@laemu.ch?subject=Passwort%20zur%C3%BCcksetzen"
              className="text-dark underline underline-offset-2 hover:text-accent-gold transition-colors"
            >
              admin@laemu.ch
            </a>{' '}
            — wir setzen dein Passwort zurück und schicken dir die neuen
            Zugangsdaten.
          </p>

          <Link href="/login" className="btn-primary w-full py-3.5">
            ← Zurück zur Anmeldung
          </Link>
        </div>
      </div>
    </div>
  )
}
