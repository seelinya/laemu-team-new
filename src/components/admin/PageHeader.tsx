import Link from 'next/link'

export function PageHeader({
  title,
  subtitle,
  action,
  back,
}: {
  title: string
  subtitle?: string
  action?: { href: string; label: string }
  back?: { href: string; label: string }
}) {
  return (
    <div className="mb-6">
      {back && (
        <Link href={back.href} className="font-sans text-xs text-text-secondary hover:text-dark">
          ← {back.label}
        </Link>
      )}
      <div className="flex items-end justify-between gap-4 mt-1">
        <div>
          <h1 className="font-heading text-2xl md:text-3xl font-black text-dark">{title}</h1>
          {subtitle && <p className="font-sans text-sm text-text-secondary mt-1">{subtitle}</p>}
        </div>
        {action && (
          <Link href={action.href} className="btn-primary whitespace-nowrap">
            + {action.label}
          </Link>
        )}
      </div>
    </div>
  )
}
