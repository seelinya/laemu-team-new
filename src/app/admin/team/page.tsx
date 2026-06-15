import { prisma } from '@/lib/db'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { TEAM_ROLES } from '@/lib/constants'
import { createTeamUser, updateTeamUser, resetPassword, deleteTeamUser } from './actions'

export const dynamic = 'force-dynamic'

const roleLabel: Record<string, string> = { ADMIN: 'Administrator', EDITOR: 'Redaktion' }

export default async function TeamPage() {
  const me = await getCurrentUser()
  if (!me) redirect('/login')
  if (me.role !== 'ADMIN') {
    return (
      <div>
        <PageHeader title="Team-Konten" />
        <p className="card p-5 font-sans text-sm text-text-secondary">
          Nur Administratoren können Team-Konten verwalten.
        </p>
      </div>
    )
  }

  const users = await prisma.teamUser.findMany({ orderBy: { createdAt: 'asc' } })

  return (
    <div>
      <PageHeader title="Team-Konten" subtitle="Zugänge für das LAEMU-Team. Administratoren verwalten Konten, Redaktion pflegt Inhalte." />

      <form action={createTeamUser} className="card p-5 mb-6 grid grid-cols-1 md:grid-cols-2 gap-3 items-end">
        <div>
          <label className="field-label">Name *</label>
          <input name="name" required className="field-input" />
        </div>
        <div>
          <label className="field-label">E-Mail *</label>
          <input name="email" type="email" required className="field-input" />
        </div>
        <div>
          <label className="field-label">Passwort * (min. 6 Zeichen)</label>
          <input name="password" type="text" required minLength={6} className="field-input" />
        </div>
        <div>
          <label className="field-label">Rolle</label>
          <select name="role" defaultValue="EDITOR" className="field-input">
            {TEAM_ROLES.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
          </select>
        </div>
        <div className="md:col-span-2">
          <SubmitButton pendingLabel="…">+ Konto anlegen</SubmitButton>
        </div>
      </form>

      <div className="card divide-y divide-border">
        {users.map((u) => (
          <div key={u.id} className="p-4">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div>
                <p className="font-heading font-bold text-dark">
                  {u.name} {u.id === me.id && <span className="font-sans text-xs text-accent-gold">(du)</span>}
                </p>
                <p className="font-sans text-xs text-text-secondary">{u.email}</p>
              </div>
              <span className={`badge ${u.active ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                {u.active ? 'Aktiv' : 'Deaktiviert'}
              </span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <form action={updateTeamUser} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={u.id} />
                <div className="flex-1 min-w-[140px]">
                  <label className="field-label">Name</label>
                  <input name="name" defaultValue={u.name} className="field-input" />
                </div>
                <div>
                  <label className="field-label">Rolle</label>
                  <select name="role" defaultValue={u.role} className="field-input">
                    {TEAM_ROLES.map((r) => <option key={r} value={r}>{roleLabel[r]}</option>)}
                  </select>
                </div>
                <label className="flex items-center gap-1.5 font-sans text-sm pb-2">
                  <input type="checkbox" name="active" defaultChecked={u.active} /> aktiv
                </label>
                <SubmitButton className="btn-secondary" pendingLabel="…">Speichern</SubmitButton>
              </form>
              <form action={resetPassword} className="flex items-end gap-2">
                <input type="hidden" name="id" value={u.id} />
                <div className="flex-1">
                  <label className="field-label">Neues Passwort setzen</label>
                  <input name="password" type="text" minLength={6} placeholder="min. 6 Zeichen" className="field-input" />
                </div>
                <SubmitButton className="btn-secondary" pendingLabel="…">Zurücksetzen</SubmitButton>
              </form>
            </div>
            {u.id !== me.id && (
              <form action={deleteTeamUser} className="mt-3">
                <input type="hidden" name="id" value={u.id} />
                <DeleteButton confirm={`Konto "${u.name}" löschen?`} />
              </form>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
