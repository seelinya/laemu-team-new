'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

type NavItem = { href: string; label: string; icon: string }

const NAV: { section: string; items: NavItem[] }[] = [
  {
    section: 'Übersicht',
    items: [{ href: '/admin', label: 'Dashboard', icon: '▦' }],
  },
  {
    section: 'Lehrgänge',
    items: [
      { href: '/admin/instrumente', label: 'Instrumente', icon: '🎻' },
      { href: '/admin/lehrpersonen', label: 'Lehrpersonen', icon: '🧑‍🏫' },
      { href: '/admin/kurse', label: 'Kurse & Lektionen', icon: '📚' },
    ],
  },
  {
    section: 'Lernvideo-Datenbank',
    items: [
      { href: '/admin/lernvideos', label: 'Lernvideos (Stücke)', icon: '🎬' },
      { href: '/admin/tags', label: 'Tags', icon: '🏷️' },
    ],
  },
  {
    section: 'Medien & Team',
    items: [
      { href: '/admin/medien', label: 'Medien-Bibliothek', icon: '🖼️' },
      { href: '/admin/team', label: 'Team-Konten', icon: '👥' },
    ],
  },
]

export function Sidebar() {
  const pathname = usePathname()
  const isActive = (href: string) =>
    href === '/admin' ? pathname === '/admin' : pathname.startsWith(href)

  return (
    <nav className="flex flex-col gap-6 p-5">
      {NAV.map((group) => (
        <div key={group.section}>
          <p className="font-sans text-[10px] font-semibold text-text-secondary uppercase tracking-widest mb-2 px-2">
            {group.section}
          </p>
          <ul className="space-y-0.5">
            {group.items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm font-sans transition-colors ${
                    isActive(item.href)
                      ? 'bg-dark text-white font-semibold'
                      : 'text-dark hover:bg-border/40'
                  }`}
                >
                  <span className="text-base leading-none">{item.icon}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  )
}
