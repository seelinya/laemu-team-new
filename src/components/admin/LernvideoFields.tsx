import {
  PLAN_OPTIONS, PLAN_LABELS, ART_DES_STUECKES, ART_LABELS,
  INSTRUMENTS, TAKTARTEN, FORMATIONEN,
} from '@/lib/constants'

type Piece = {
  title: string; artist: string; composer: string; year: number | null
  instrumentLabel: string; formation: string; meter: string | null; taktart: string | null
  difficultyNum: number; level: number; stufen: number
  artDesStueckes: string; plan: string; price: number
  imageUrl: string | null; intro: string | null
  hasMixer: boolean; masterVideoType: string; masterVideoUrl: string | null
  introVideoLabel: string | null; introVideoDuration: string | null; introVideoUrl: string | null
  published: boolean; sortOrder: number
}

function TagChecklist({ field, options, selected }: { field: string; options: string[]; selected: string[] }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
      {options.length === 0 && <span className="font-sans text-xs text-text-secondary">Kein Vokabular angelegt.</span>}
      {options.map((opt) => (
        <label key={opt} className="flex items-center gap-1.5 font-sans text-sm">
          <input type="checkbox" name={field} value={opt} defaultChecked={selected.includes(opt)} />
          {opt}
        </label>
      ))}
    </div>
  )
}

export function LernvideoFields({
  piece,
  styleVocab,
  melodieVocab,
  selectedStyle = [],
  selectedMelodie = [],
  formationsText = '',
  notes = { violinschluessel: false, griffschrift: false },
}: {
  piece?: Piece
  styleVocab: string[]
  melodieVocab: string[]
  selectedStyle?: string[]
  selectedMelodie?: string[]
  formationsText?: string
  notes?: { violinschluessel: boolean; griffschrift: boolean }
}) {
  return (
    <div className="space-y-6">
      {/* Grunddaten */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="field-label">Titel *</label>
          <input name="title" required defaultValue={piece?.title} className="field-input" />
        </div>
        <div>
          <label className="field-label">Interpret / Kapelle</label>
          <input name="artist" defaultValue={piece?.artist} className="field-input" />
        </div>
        <div>
          <label className="field-label">Komponist</label>
          <input name="composer" defaultValue={piece?.composer} className="field-input" />
        </div>
        <div>
          <label className="field-label">Jahr</label>
          <input name="year" type="number" defaultValue={piece?.year ?? ''} className="field-input" />
        </div>
        <div>
          <label className="field-label">Haupt-Instrument</label>
          <input name="instrumentLabel" list="instrument-list" defaultValue={piece?.instrumentLabel} className="field-input" />
          <datalist id="instrument-list">{INSTRUMENTS.map((i) => <option key={i} value={i} />)}</datalist>
        </div>
        <div>
          <label className="field-label">Formation</label>
          <select name="formation" defaultValue={piece?.formation ?? ''} className="field-input">
            <option value="">—</option>
            {FORMATIONEN.map((f) => <option key={f} value={f}>{f}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Taktart</label>
          <select name="taktart" defaultValue={piece?.taktart ?? ''} className="field-input">
            <option value="">—</option>
            {TAKTARTEN.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Metrum (z. B. 3/4)</label>
          <input name="meter" defaultValue={piece?.meter ?? ''} className="field-input" />
        </div>
      </section>

      {/* Einstufung */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div>
          <label className="field-label">Schwierigkeit (1–5)</label>
          <input name="difficultyNum" type="number" min={1} max={5} defaultValue={piece?.difficultyNum ?? 1} className="field-input" />
        </div>
        <div>
          <label className="field-label">Level</label>
          <input name="level" type="number" min={1} defaultValue={piece?.level ?? 1} className="field-input" />
        </div>
        <div>
          <label className="field-label">Stufen (Lernvideos)</label>
          <input name="stufen" type="number" min={1} defaultValue={piece?.stufen ?? 1} className="field-input" />
        </div>
        <div>
          <label className="field-label">Preis (CHF)</label>
          <input name="price" type="number" min={0} defaultValue={piece?.price ?? 0} className="field-input" />
        </div>
        <div>
          <label className="field-label">Plan / Freischaltung</label>
          <select name="plan" defaultValue={piece?.plan ?? 'free'} className="field-input">
            {PLAN_OPTIONS.map((p) => <option key={p} value={p}>{PLAN_LABELS[p]}</option>)}
          </select>
        </div>
        <div>
          <label className="field-label">Art des Stückes</label>
          <select name="artDesStueckes" defaultValue={piece?.artDesStueckes ?? 'volkstuemlich'} className="field-input">
            {ART_DES_STUECKES.map((a) => <option key={a} value={a}>{ART_LABELS[a]}</option>)}
          </select>
        </div>
        <div className="col-span-2 md:col-span-2">
          <label className="field-label">Reihenfolge</label>
          <input name="sortOrder" type="number" defaultValue={piece?.sortOrder ?? 0} className="field-input w-28" />
        </div>
      </section>

      {/* Tags */}
      <section className="space-y-4">
        <div>
          <label className="field-label">Stil-Tags (volkstümlich)</label>
          <TagChecklist field="styleTags" options={styleVocab} selected={selectedStyle} />
          <input name="styleTagsExtra" placeholder="Weitere, kommagetrennt" className="field-input mt-2" />
        </div>
        <div>
          <label className="field-label">Melodie-Tags (bekannte Melodien)</label>
          <TagChecklist field="melodieTags" options={melodieVocab} selected={selectedMelodie} />
          <input name="melodieTagsExtra" placeholder="Weitere, kommagetrennt" className="field-input mt-2" />
        </div>
        <div>
          <label className="field-label">Bekannte Einspielungen (kommagetrennt)</label>
          <input name="formations" defaultValue={formationsText} placeholder="z. B. Kapelle Schwyz, Bodästänix" className="field-input" />
        </div>
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 font-sans text-sm">
            <input type="checkbox" name="notesViolin" defaultChecked={notes.violinschluessel} /> Violinschlüssel-Noten
          </label>
          <label className="flex items-center gap-2 font-sans text-sm">
            <input type="checkbox" name="notesGriff" defaultChecked={notes.griffschrift} /> Griffschrift-Noten
          </label>
        </div>
      </section>

      {/* Medien & Video */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className="field-label">Titelbild-URL</label>
          <input name="imageUrl" defaultValue={piece?.imageUrl ?? ''} placeholder="/uploads/… oder https://…" className="field-input" />
        </div>
        <div>
          <label className="field-label">Master-Video-Typ</label>
          <select name="masterVideoType" defaultValue={piece?.masterVideoType ?? 'laemu'} className="field-input">
            <option value="laemu">LAEMU-Player</option>
            <option value="youtube">YouTube</option>
            <option value="vimeo">Vimeo</option>
          </select>
        </div>
        <div>
          <label className="field-label">Master-Video-URL</label>
          <input name="masterVideoUrl" defaultValue={piece?.masterVideoUrl ?? ''} className="field-input" />
        </div>
        <div>
          <label className="field-label">Einführungsvideo — Titel</label>
          <input name="introVideoLabel" defaultValue={piece?.introVideoLabel ?? ''} className="field-input" />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="field-label">Dauer</label>
            <input name="introVideoDuration" defaultValue={piece?.introVideoDuration ?? ''} placeholder="4:32" className="field-input" />
          </div>
          <div>
            <label className="field-label">URL</label>
            <input name="introVideoUrl" defaultValue={piece?.introVideoUrl ?? ''} className="field-input" />
          </div>
        </div>
        <div className="md:col-span-2">
          <label className="field-label">Einleitungstext</label>
          <textarea name="intro" rows={4} defaultValue={piece?.intro ?? ''} className="field-input" />
        </div>
        <div className="flex items-center gap-6">
          <label className="flex items-center gap-2 font-sans text-sm">
            <input type="checkbox" name="hasMixer" defaultChecked={piece?.hasMixer ?? false} /> Mixer verfügbar
          </label>
          <label className="flex items-center gap-2 font-sans text-sm">
            <input type="checkbox" name="published" defaultChecked={piece?.published ?? true} /> Veröffentlicht
          </label>
        </div>
      </section>
    </div>
  )
}
