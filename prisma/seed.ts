// ─── Seed: importiert die bestehenden Frontend-Inhalte ins Team-Backend ───────
// Re-runnable: Inhalte (Kurse, Lernvideos, Instrumente, Tags, Lehrpersonen)
// werden geleert und neu angelegt. Team-Konten & Medien bleiben erhalten;
// das Admin-Konto wird per Upsert sichergestellt.

import { PrismaClient } from '@prisma/client'
import { randomBytes, scryptSync } from 'crypto'

const prisma = new PrismaClient()

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex')
  const derived = scryptSync(password, salt, 64).toString('hex')
  return `scrypt$${salt}$${derived}`
}

const J = (v: unknown) => JSON.stringify(v)

// ─── Stammdaten ───────────────────────────────────────────────────────────────

const INSTRUMENTS: { slug: string; label: string; emoji: string }[] = [
  { slug: 'schwyzer', label: 'Schwyzerörgeli', emoji: '🎶' },
  { slug: 'handorgel', label: 'Handorgel', emoji: '🪗' },
  { slug: 'bassgeige', label: 'Bassgeige', emoji: '🎻' },
  { slug: 'klavierbegleitung', label: 'Klavierbegleitung', emoji: '🎹' },
  { slug: 'klarinette', label: 'Klarinette', emoji: '🎷' },
  { slug: 'allgemein', label: 'Allgemein', emoji: '🎼' },
]

const TEACHERS = [
  { name: 'Cyrill Rusch', role: 'Lehrer', imageUrl: '/images/cyrill-rusch.jpg' },
  { name: 'Franz Hess', role: 'Lehrer', imageUrl: '/images/franz-hess.jpg' },
  { name: 'Seebi Diener', role: 'Lehrer', imageUrl: '/images/seebi-diener.jpg' },
  { name: 'Cécile Schmidig', role: 'Lehrerin', imageUrl: '/images/cecile-schmidig.jpg' },
  { name: 'Simon Rusch', role: 'Lehrer', imageUrl: '/images/simon-rusch.jpg' },
  { name: 'Simon Lüthi', role: 'Lehrer', imageUrl: '/images/simon-luethi.jpg' },
  { name: 'Hansruedi Wenger', role: 'Lehrer' },
]

const TAGS: { name: string; category: string }[] = [
  ...['Schwyzerörgeli', 'Handorgel', 'Bassgeige', 'Klavierbegleitung', 'Klarinette'].map((n) => ({ name: n, category: 'INSTRUMENT' })),
  ...['Schottisch', 'Ländler', 'Walzer', 'Mazurka', 'Polka', 'Schnellpolka', 'Stümpäli', 'Marsch', 'Lied'].map((n) => ({ name: n, category: 'TAKTART' })),
  ...['Urchig', 'Modern', 'Konzertant', 'Illgauer Stil', 'Innerschwyzer Stil', 'Berner Stil', 'Bündner Stil'].map((n) => ({ name: n, category: 'STYLE' })),
  ...['Schlager', 'Kinderlied', 'Weihnachtslied', 'Pop', 'Rock'].map((n) => ({ name: n, category: 'MELODIE' })),
  ...['Free', 'Starter', 'Pro'].map((n) => ({ name: n, category: 'PLAN' })),
]

// ─── Kurse / Module / Lektionen ───────────────────────────────────────────────

type SeedLesson = { title: string; duration: string; type: string }
type SeedModule = { title: string; status: string; lessons: SeedLesson[] }
type SeedCourse = {
  slug: string; title: string; instrument: string; level: string; emoji: string; teacher: string; modules: SeedModule[]
}

const COURSES: SeedCourse[] = [
  {
    slug: 'grundlagen', title: 'Grundlagenkurs', instrument: 'handorgel', level: 'Starter', emoji: '🪗', teacher: 'Hansruedi Wenger',
    modules: [
      { title: 'Einführung', status: 'completed', lessons: [
        { title: 'Auspacken des Instrumentes', duration: '5 min', type: 'video' },
        { title: 'Stimmen & Intonation', duration: '8 min', type: 'video' },
        { title: 'Die richtige Haltung', duration: '10 min', type: 'video' },
        { title: 'Die Knöpfe kennenlernen', duration: '12 min', type: 'video' },
        { title: 'Dein erster Klang', duration: '7 min', type: 'video' },
      ] },
      { title: 'Erste Schritte mit der Handorgel', status: 'in-progress', lessons: [
        { title: 'Die Bassseite verstehen', duration: '10 min', type: 'video' },
        { title: 'Die Diskantseite', duration: '12 min', type: 'video' },
        { title: 'Koordination beider Hände', duration: '15 min', type: 'video+text' },
        { title: 'Erste Übung: Polka-Rhythmus', duration: '18 min', type: 'video' },
      ] },
      { title: 'System der Handorgel', status: 'not-started', lessons: [
        { title: 'Die Tonleiter', duration: '8 min', type: 'video+text' },
        { title: 'Grundakkorde', duration: '12 min', type: 'video' },
        { title: 'Bassbegleitung', duration: '15 min', type: 'video' },
      ] },
      { title: 'Erste Lieder', status: 'not-started', lessons: [
        { title: 'Einfache Polka — Schritt 1', duration: '20 min', type: 'video' },
        { title: 'Einfache Polka — Schritt 2', duration: '20 min', type: 'video' },
        { title: 'Erste Mazurka', duration: '25 min', type: 'video' },
      ] },
      { title: 'Feedback & Weiterentwicklung', status: 'not-started', lessons: [
        { title: 'Selbstbewertung — wo stehst du?', duration: '10 min', type: 'text' },
        { title: 'Tipps vom Lehrer', duration: '15 min', type: 'video' },
      ] },
    ],
  },
  {
    slug: 'grundlagen', title: 'Grundlagenkurs Schwyzerörgeli', instrument: 'schwyzer', level: 'Starter', emoji: '🎶', teacher: 'Cyrill Rusch',
    modules: [
      { title: 'Einführung ins Schwyzerörgeli', status: 'completed', lessons: [
        { title: 'Das Schwyzerörgeli kennenlernen', duration: '6 min', type: 'video' },
        { title: 'Stimmung & Pflege im Überblick', duration: '9 min', type: 'video' },
        { title: 'Die richtige Haltung', duration: '10 min', type: 'video' },
        { title: 'Knöpfe & Register kennenlernen', duration: '12 min', type: 'video' },
        { title: 'Dein erster Ton', duration: '7 min', type: 'video' },
      ] },
      { title: 'Erste Schritte mit dem Örgeli', status: 'in-progress', lessons: [
        { title: 'Die Bassseite — die Begleitung', duration: '10 min', type: 'video' },
        { title: 'Die Diskantseite — die Melodie', duration: '12 min', type: 'video' },
        { title: 'Zugrichtung & Balgführung', duration: '14 min', type: 'video+text' },
        { title: 'Erste Tonleiter — ziehend & stossend', duration: '16 min', type: 'video' },
      ] },
      { title: 'Das diatonische System verstehen', status: 'not-started', lessons: [
        { title: 'Wie das diatonische System funktioniert', duration: '11 min', type: 'video+text' },
        { title: 'Grundakkorde auf der Bassseite', duration: '13 min', type: 'video' },
        { title: 'Wechsel zwischen den Reihen', duration: '15 min', type: 'video' },
      ] },
      { title: 'Erste Ländler & Walzer', status: 'not-started', lessons: [
        { title: 'Einfacher Walzer — Schritt 1', duration: '20 min', type: 'video' },
        { title: 'Einfacher Walzer — Schritt 2', duration: '20 min', type: 'video' },
        { title: 'Erste Appenzeller Polka', duration: '22 min', type: 'video' },
      ] },
      { title: 'Feedback & Weiterentwicklung', status: 'not-started', lessons: [
        { title: 'Selbstbewertung — wo stehst du?', duration: '10 min', type: 'text' },
        { title: 'Tipps von Cyrill', duration: '15 min', type: 'video' },
      ] },
    ],
  },
  {
    slug: 'harmonielehre', title: 'Harmonielehre', instrument: 'allgemein', level: 'Allgemein', emoji: '🎼', teacher: 'Franz Hess',
    modules: [
      { title: 'Grundlagen der Harmonielehre', status: 'completed', lessons: [
        { title: 'Intervalle verstehen', duration: '11 min', type: 'video+text' },
        { title: 'Dur- und Moll-Tonleitern', duration: '13 min', type: 'video' },
        { title: 'Dreiklänge bilden', duration: '10 min', type: 'video' },
      ] },
      { title: 'Akkorde & Kadenzen', status: 'in-progress', lessons: [
        { title: 'Die Grundkadenz (I–IV–V)', duration: '14 min', type: 'video+text' },
        { title: 'Akkord-Umkehrungen', duration: '12 min', type: 'video' },
        { title: 'Septakkorde in der Volksmusik', duration: '15 min', type: 'video' },
      ] },
      { title: 'Anwendung in der Ländlermusik', status: 'not-started', lessons: [
        { title: 'Den passenden Begleitsatz finden', duration: '16 min', type: 'video' },
        { title: 'Einfache Modulationen', duration: '13 min', type: 'video+text' },
      ] },
    ],
  },
  {
    slug: 'taktarten', title: 'Taktarten in der Ländlermusik', instrument: 'allgemein', level: 'Allgemein', emoji: '🥁', teacher: 'Seebi Diener',
    modules: [
      { title: 'Die Grundtaktarten', status: 'completed', lessons: [
        { title: 'Walzer — der 3/4-Takt', duration: '9 min', type: 'video' },
        { title: 'Polka — der 2/4-Takt', duration: '8 min', type: 'video' },
        { title: 'Marsch — der 4/4-Takt', duration: '8 min', type: 'video' },
      ] },
      { title: 'Weitere Taktarten', status: 'in-progress', lessons: [
        { title: 'Mazurka — betonter 3/4-Takt', duration: '11 min', type: 'video+text' },
        { title: 'Schottisch & Polka-Varianten', duration: '12 min', type: 'video' },
      ] },
      { title: 'Rhythmusgefühl entwickeln', status: 'not-started', lessons: [
        { title: 'Üben mit dem Metronom', duration: '10 min', type: 'video' },
        { title: 'Betonung & Phrasierung', duration: '13 min', type: 'video+text' },
      ] },
    ],
  },
  {
    slug: 'buehnenpraesenz', title: 'Bühnenpräsenz', instrument: 'allgemein', level: 'Allgemein', emoji: '🎤', teacher: 'Cécile Schmidig',
    modules: [
      { title: 'Sicher auftreten', status: 'not-started', lessons: [
        { title: 'Lampenfieber meistern', duration: '12 min', type: 'video+text' },
        { title: 'Körperhaltung & Ausstrahlung', duration: '10 min', type: 'video' },
        { title: 'Blickkontakt mit dem Publikum', duration: '8 min', type: 'video' },
      ] },
      { title: 'Publikumsinteraktion', status: 'not-started', lessons: [
        { title: 'Die gelungene Ansage', duration: '11 min', type: 'video' },
        { title: 'Spannung & Dynamik im Programm', duration: '14 min', type: 'video+text' },
      ] },
    ],
  },
]

// ─── Lernvideos (Stücke) ──────────────────────────────────────────────────────

const LERNVIDEOS = [
  {
    title: 'Dr Alperose', artist: 'Willi Valotti', composer: 'Willi Valotti', year: 1978, instrumentLabel: 'Handorgel',
    formation: 'Trio', meter: '3/4', taktart: 'Walzer', difficultyNum: 3, level: 2, stufen: 3,
    artDesStueckes: 'volkstuemlich', plan: 'starter', price: 18, hasMixer: true,
    styleTags: ['Urchig', 'Innerschwyzer Stil'], melodieTags: [], autoTags: ['Handorgel', 'Schwyzerörgeli', 'Starter', 'Grundlagenkurs'],
    formations: ['Hess-Rusch-Hegner Trio', 'Kapelle Schwyz', 'Bodästänix'],
    notes: { violinschluessel: true, griffschrift: true },
    img: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&q=80',
    intro: 'Dr Alperose ist ein klassischer Ländlerwalzer im 3/4-Takt, komponiert von Willi Valotti im Jahr 1978. Das Stück gehört zum Standardrepertoire jeder Schweizer Ländlerkapelle.',
    introVideoLabel: 'Einführungsvideo — Überblick & Aufbau des Stückes', introVideoDuration: '4:32',
  },
  {
    title: 'Ländler im Dreivierteltakt', artist: 'Kapelle Hess-Ruedi-Hegner', composer: 'Hess', year: 1995, instrumentLabel: 'Schwyzerörgeli',
    formation: 'Kapelle', meter: '3/4', taktart: 'Ländler', difficultyNum: 2, level: 1, stufen: 2,
    artDesStueckes: 'volkstuemlich', plan: 'starter', price: 18, hasMixer: false,
    styleTags: ['Modern', 'Konzertant'], melodieTags: [], autoTags: ['Schwyzerörgeli', 'Starter'],
    formations: [], notes: { violinschluessel: true, griffschrift: false },
    img: 'https://images.unsplash.com/photo-1464375117522-1311d6a5b81f?w=800&q=80',
  },
  {
    title: 'Abendstern-Polka', artist: 'Bodästänix', composer: 'Unbekannt', year: 2003, instrumentLabel: 'Handorgel',
    formation: 'Quartett', meter: '2/4', taktart: 'Polka', difficultyNum: 4, level: 3, stufen: 3,
    artDesStueckes: 'volkstuemlich', plan: 'pro', price: 18, hasMixer: false,
    styleTags: ['Urchig', 'Berner Stil'], melodieTags: [], autoTags: ['Handorgel', 'Pro'],
    formations: [], notes: { violinschluessel: false, griffschrift: true },
    img: 'https://images.unsplash.com/photo-1415886670524-cc42c35e9fd4?w=800&q=80',
  },
  {
    title: 'Innerschwizer Schottisch', artist: 'Trio Rigi', composer: 'Müller', year: 1988, instrumentLabel: 'Klarinette',
    formation: 'Trio', meter: null, taktart: 'Schottisch', difficultyNum: 3, level: 2, stufen: 2,
    artDesStueckes: 'volkstuemlich', plan: 'starter', price: 18, hasMixer: false,
    styleTags: ['Innerschwyzer Stil'], melodieTags: [], autoTags: ['Klarinette', 'Starter'],
    formations: [], notes: { violinschluessel: false, griffschrift: false },
    img: 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=800&q=80',
  },
  {
    title: 'Walzer am See', artist: 'Lisa Frei', composer: 'Frei', year: 2015, instrumentLabel: 'Klavierbegleitung',
    formation: 'Solo', meter: '3/4', taktart: 'Walzer', difficultyNum: 2, level: 2, stufen: 2,
    artDesStueckes: 'volkstuemlich', plan: 'free', price: 0, hasMixer: false,
    styleTags: ['Modern'], melodieTags: [], autoTags: ['Klavierbegleitung', 'Free'],
    formations: [], notes: { violinschluessel: true, griffschrift: false },
    img: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800&q=80',
  },
  {
    title: 'Bergbach-Mazurka', artist: 'Hess-Rusch-Hegner', composer: 'Rusch', year: 1972, instrumentLabel: 'Bassgeige',
    formation: 'Kapelle', meter: '3/4', taktart: 'Mazurka', difficultyNum: 5, level: 4, stufen: 4,
    artDesStueckes: 'volkstuemlich', plan: 'pro', price: 18, hasMixer: false,
    styleTags: ['Konzertant', 'Bündner Stil'], melodieTags: [], autoTags: ['Bassgeige', 'Pro'],
    formations: [], notes: { violinschluessel: true, griffschrift: true },
    img: 'https://images.unsplash.com/photo-1429962714451-bb934ecdc4ec?w=800&q=80',
  },
  {
    title: 'Stille Nacht', artist: 'Verschiedene Kapellen', composer: 'Franz Xaver Gruber', year: 1818, instrumentLabel: 'Handorgel',
    formation: 'Trio', meter: null, taktart: null, difficultyNum: 1, level: 1, stufen: 1,
    artDesStueckes: 'bekannte_melodie', plan: 'free', price: 0, hasMixer: false,
    styleTags: [], melodieTags: ['Weihnachtslied'], autoTags: ['Handorgel', 'Free', 'Bekannte Melodie'],
    formations: [], notes: { violinschluessel: true, griffschrift: false },
    img: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=800&q=80',
  },
]

// Stimmen-Sektionen & Mixer für "Dr Alperose" (Detailansicht im Frontend).
const ALPEROSE_SECTIONS = [
  {
    label: '1. Stimme Handorgel', instrument: 'Handorgel', color: '#C4973A', hasLaemuPlayer: true,
    videos: [
      { label: '1. Stimme — Einführung & Takt 1–8', duration: '12 Min.', done: true },
      { label: '1. Stimme — Takt 9–16 mit Übergängen', duration: '14 Min.', done: true },
      { label: '1. Stimme — Teil B & Zusammenfassung', duration: '11 Min.', done: false },
    ],
    noten: [
      { label: 'Violinschlüssel', notenKey: 'violin', price: 5 },
      { label: 'Griffschrift', notenKey: 'griff', price: 5 },
      { label: 'LAEMU-Notation', notenKey: 'laemu', price: 5 },
    ],
    audio: [
      { label: 'Vorspielen — ganzes Stück', duration: '3:42', type: 'audio' },
      { label: 'Slow-Version 50%', duration: '7:24', type: 'audio' },
      { label: 'Zusammenspiel Trio', duration: '3:42', type: 'youtube' },
    ],
  },
  {
    label: '2. Stimme Handorgel', instrument: 'Handorgel', color: '#C4973A', hasLaemuPlayer: true,
    videos: [
      { label: '2. Stimme — Einführung & Begleitfiguren', duration: '10 Min.', done: false },
      { label: '2. Stimme — Rhythmus & Zusammenspiel', duration: '12 Min.', done: false },
    ],
    noten: [
      { label: 'Violinschlüssel', notenKey: 'violin', price: 5 },
      { label: 'LAEMU-Notation', notenKey: 'laemu', price: 5 },
    ],
    audio: [{ label: 'Vorspielen — 2. Stimme solo', duration: '3:42', type: 'audio' }],
  },
  {
    label: '1. Stimme Schwyzerörgeli', instrument: 'Schwyzerörgeli', color: '#5A8A6A', hasLaemuPlayer: false,
    videos: [
      { label: '1. Stimme SÖ — Einführung & Grifftechnik', duration: '13 Min.', done: false },
      { label: '1. Stimme SÖ — Teil A komplett', duration: '11 Min.', done: false },
    ],
    noten: [
      { label: 'Griffschrift Schwyzerörgeli', notenKey: 'griff-soe', price: 5 },
      { label: 'Violinschlüssel', notenKey: 'violin', price: 5 },
    ],
    audio: [{ label: 'Vorspielen — Schwyzerörgeli', duration: '3:42', type: 'audio' }],
  },
  {
    label: 'Bassbegleitung', instrument: 'Bass', color: '#8A5A4A', hasLaemuPlayer: false,
    videos: [
      { label: 'Bass — Grundrhythmus im 3/4-Takt', duration: '9 Min.', done: false },
      { label: 'Bass — Variationen & Fills', duration: '8 Min.', done: false },
    ],
    noten: [{ label: 'Violinschlüssel', notenKey: 'violin', price: 5 }],
    audio: [],
  },
]

const ALPEROSE_MUSICIANS = [
  { name: 'Seebi Diener', voice: '1. Stimme', instrument: 'Handorgel', volume: 85, muted: false, color: '#C4973A' },
  { name: 'Cyrill Rusch', voice: '2. Stimme', instrument: 'Schwyzerörgeli', volume: 75, muted: false, color: '#5A8A6A' },
  { name: 'Franz Hess', voice: 'Begleitung', instrument: 'Klavier', volume: 70, muted: false, color: '#7A6A9A' },
  { name: 'Simon Rusch', voice: 'Bassbegleitung', instrument: 'Bass', volume: 68, muted: true, color: '#8A5A4A' },
]

const ALPEROSE_VOICES = [
  { label: '1. Stimme Handorgel', volume: 80, muted: false, color: '#C4973A' },
  { label: '2. Stimme Handorgel', volume: 70, muted: false, color: '#C4973A' },
  { label: '1. Stimme Schwyzerörgeli', volume: 80, muted: false, color: '#5A8A6A' },
  { label: '2. Stimme Schwyzerörgeli', volume: 70, muted: false, color: '#5A8A6A' },
  { label: 'Bassbegleitung', volume: 75, muted: false, color: '#8A5A4A' },
  { label: 'Klavierbegleitung', volume: 65, muted: true, color: '#7A6A9A' },
]

async function main() {
  // ── Admin-Konto ──
  const email = (process.env.SEED_ADMIN_EMAIL || 'admin@laemu.ch').toLowerCase()
  const password = process.env.SEED_ADMIN_PASSWORD || 'laemu-admin'
  const name = process.env.SEED_ADMIN_NAME || 'LAEMU Admin'
  await prisma.teamUser.upsert({
    where: { email },
    update: { role: 'ADMIN', name, active: true },
    create: { email, name, role: 'ADMIN', passwordHash: hashPassword(password) },
  })
  console.log(`✓ Admin-Konto: ${email} / ${password}`)

  // ── Inhalte leeren (Kinder via Cascade) ──
  await prisma.lernvideo.deleteMany()
  await prisma.course.deleteMany()
  await prisma.tag.deleteMany()
  await prisma.teacher.deleteMany()
  await prisma.instrument.deleteMany()

  // ── Instrumente ──
  const instrumentBySlug: Record<string, string> = {}
  for (let i = 0; i < INSTRUMENTS.length; i++) {
    const inst = INSTRUMENTS[i]
    const created = await prisma.instrument.create({ data: { ...inst, sortOrder: i } })
    instrumentBySlug[inst.slug] = created.id
  }
  console.log(`✓ ${INSTRUMENTS.length} Instrumente`)

  // ── Lehrpersonen ──
  const teacherByName: Record<string, string> = {}
  for (let i = 0; i < TEACHERS.length; i++) {
    const t = TEACHERS[i]
    const created = await prisma.teacher.create({ data: { ...t, sortOrder: i } })
    teacherByName[t.name] = created.id
  }
  console.log(`✓ ${TEACHERS.length} Lehrpersonen`)

  // ── Tags ──
  for (let i = 0; i < TAGS.length; i++) {
    await prisma.tag.create({ data: { ...TAGS[i], sortOrder: i } })
  }
  console.log(`✓ ${TAGS.length} Tags`)

  // ── Kurse / Module / Lektionen ──
  for (let ci = 0; ci < COURSES.length; ci++) {
    const c = COURSES[ci]
    await prisma.course.create({
      data: {
        slug: c.slug,
        title: c.title,
        level: c.level,
        emoji: c.emoji,
        teacherName: c.teacher,
        teacherId: teacherByName[c.teacher] ?? null,
        instrumentId: instrumentBySlug[c.instrument],
        sortOrder: ci,
        published: true,
        modules: {
          create: c.modules.map((m, mi) => ({
            title: m.title,
            slug: `modul-${mi + 1}`,
            defaultStatus: m.status,
            sortOrder: mi,
            lessons: {
              create: m.lessons.map((l, li) => ({
                title: l.title,
                slug: `lektion-${mi}-${li}`,
                duration: l.duration,
                type: l.type,
                sortOrder: li,
              })),
            },
          })),
        },
      },
    })
  }
  console.log(`✓ ${COURSES.length} Kurse mit Modulen & Lektionen`)

  // ── Lernvideos ──
  for (let vi = 0; vi < LERNVIDEOS.length; vi++) {
    const v = LERNVIDEOS[vi]
    const isAlperose = v.title === 'Dr Alperose'
    await prisma.lernvideo.create({
      data: {
        title: v.title, artist: v.artist, composer: v.composer, year: v.year,
        instrumentLabel: v.instrumentLabel, formation: v.formation, meter: v.meter, taktart: v.taktart,
        difficultyNum: v.difficultyNum, level: v.level, stufen: v.stufen,
        artDesStueckes: v.artDesStueckes, plan: v.plan, price: v.price, hasMixer: v.hasMixer,
        styleTags: J(v.styleTags), melodieTags: J(v.melodieTags), autoTags: J(v.autoTags),
        formations: J(v.formations), notesAvailable: J(v.notes),
        imageUrl: v.img, intro: (v as { intro?: string }).intro ?? null,
        introVideoLabel: (v as { introVideoLabel?: string }).introVideoLabel ?? null,
        introVideoDuration: (v as { introVideoDuration?: string }).introVideoDuration ?? null,
        masterVideoType: 'laemu',
        published: true, sortOrder: vi,
        stimmenSections: isAlperose
          ? {
              create: ALPEROSE_SECTIONS.map((s, si) => ({
                label: s.label, instrument: s.instrument, color: s.color, hasLaemuPlayer: s.hasLaemuPlayer, sortOrder: si,
                videos: { create: s.videos.map((vid, i) => ({ ...vid, sortOrder: i })) },
                noten: { create: s.noten.map((n, i) => ({ ...n, sortOrder: i })) },
                audioSamples: { create: s.audio.map((a, i) => ({ label: a.label, duration: a.duration, type: a.type, sortOrder: i })) },
              })),
            }
          : undefined,
        mixerMusicians: isAlperose
          ? { create: ALPEROSE_MUSICIANS.map((m, i) => ({ ...m, sortOrder: i })) }
          : undefined,
        voices: isAlperose
          ? { create: ALPEROSE_VOICES.map((vo, i) => ({ ...vo, sortOrder: i })) }
          : undefined,
      },
    })
  }
  console.log(`✓ ${LERNVIDEOS.length} Lernvideos (inkl. Stimmen & Mixer für "Dr Alperose")`)

  console.log('\n✅ Seed abgeschlossen.')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
