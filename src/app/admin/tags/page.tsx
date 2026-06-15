import { prisma } from '@/lib/db'
import { PageHeader } from '@/components/admin/PageHeader'
import { SubmitButton, DeleteButton } from '@/components/admin/ui'
import { TAG_CATEGORIES, TAG_CATEGORY_LABELS } from '@/lib/constants'
import { createTag, deleteTag } from './actions'

export const dynamic = 'force-dynamic'

export default async function TagsPage() {
  const tags = await prisma.tag.findMany({ orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }, { name: 'asc' }] })
  const byCategory = (cat: string) => tags.filter((t) => t.category === cat)

  return (
    <div>
      <PageHeader
        title="Tags"
        subtitle="Vokabular zum Verschlagworten der Lernvideos. Diese Tags erscheinen als Auswahl in den Editoren."
      />

      <form action={createTag} className="card p-5 mb-6 grid grid-cols-1 md:grid-cols-[1fr_220px_auto] gap-3 items-end">
        <div>
          <label className="field-label">Tag-Name *</label>
          <input name="name" required placeholder="z. B. Innerschwyzer Stil" className="field-input" />
        </div>
        <div>
          <label className="field-label">Kategorie</label>
          <select name="category" className="field-input" defaultValue="STYLE">
            {TAG_CATEGORIES.map((c) => (
              <option key={c} value={c}>{TAG_CATEGORY_LABELS[c]}</option>
            ))}
          </select>
        </div>
        <SubmitButton pendingLabel="…">+ Tag hinzufügen</SubmitButton>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {TAG_CATEGORIES.map((cat) => (
          <div key={cat} className="card p-5">
            <h2 className="font-heading text-base font-bold text-dark mb-3">
              {TAG_CATEGORY_LABELS[cat]}{' '}
              <span className="font-sans text-xs font-normal text-text-secondary">({byCategory(cat).length})</span>
            </h2>
            <div className="flex flex-wrap gap-2">
              {byCategory(cat).length === 0 && (
                <p className="font-sans text-xs text-text-secondary">Keine Tags.</p>
              )}
              {byCategory(cat).map((t) => (
                <form key={t.id} action={deleteTag} className="inline-flex">
                  <input type="hidden" name="id" value={t.id} />
                  <span className="badge bg-border/50 text-dark inline-flex items-center gap-1.5">
                    {t.name}
                    <DeleteButton label="×" confirm={`Tag "${t.name}" löschen?`} className="text-text-secondary hover:text-red-700 font-bold leading-none" />
                  </span>
                </form>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
