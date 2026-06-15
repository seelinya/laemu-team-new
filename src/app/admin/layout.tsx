import Link from 'next/link'
import { redirect } from 'next/navigation'
import { getCurrentUser } from '@/lib/session'
import { logoutAction } from '@/app/login/actions'
import { Sidebar } from '@/components/admin/Sidebar'

export const dynamic = 'force-dynamic'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser()
  if (!user) redirect('/login')

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-white border-r border-border hidden md:flex md:flex-col sticky top-0 h-screen overflow-y-auto">
        <div className="px-5 py-5 border-b border-border">
          <Link href="/admin" className="font-serif text-2xl font-bold text-dark">
            LAEMU
          </Link>
          <p className="font-sans text-[11px] text-text-secondary uppercase tracking-widest">
            Team-Backend
          </p>
        </div>
        <Sidebar />
      </aside>

      {/* Main */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="bg-white border-b border-border px-6 py-3 flex items-center justify-between sticky top-0 z-10">
          <Link href="/admin" className="md:hidden font-serif text-lg font-bold text-dark">
            LAEMU
          </Link>
          <div className="flex-1" />
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-sans text-sm font-semibold text-dark leading-tight">{user.name}</p>
              <p className="font-sans text-[11px] text-text-secondary leading-tight">
                {user.email} · {user.role === 'ADMIN' ? 'Administrator' : 'Redaktion'}
              </p>
            </div>
            <form action={logoutAction}>
              <button type="submit" className="btn-secondary py-1.5 px-3 text-xs">
                Abmelden
              </button>
            </form>
          </div>
        </header>

        <main className="flex-1 p-6 max-w-6xl w-full">{children}</main>
      </div>
    </div>
  )
}
