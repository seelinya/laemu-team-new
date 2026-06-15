import type {
  Lernvideo, StimmeSection, StimmeVideo, Noten, AudioSample,
  MixerMusician, Voice, Course, Module, Lesson, Instrument,
} from '@prisma/client'
import { parseStringArray, parseObject } from './json'

// Wandelt die DB-Repräsentation (JSON-Strings) in das vom Frontend erwartete
// Format um (Arrays/Objekte ausgepackt).

type SectionWithChildren = StimmeSection & {
  videos: StimmeVideo[]
  noten: Noten[]
  audioSamples: AudioSample[]
}
type LernvideoFull = Lernvideo & {
  stimmenSections: SectionWithChildren[]
  mixerMusicians: MixerMusician[]
  voices: Voice[]
}

export function serializeLernvideo(v: LernvideoFull) {
  return {
    id: v.id,
    title: v.title,
    artist: v.artist,
    composer: v.composer,
    year: v.year,
    instrument: v.instrumentLabel,
    formation: v.formation,
    meter: v.meter,
    taktart: v.taktart,
    difficultyNum: v.difficultyNum,
    level: v.level,
    stufen: v.stufen,
    artDesStückes: v.artDesStueckes,
    difficultyPlan: v.plan,
    plan: v.plan,
    price: v.price,
    intro: v.intro,
    hasMixer: v.hasMixer,
    styleTags: parseStringArray(v.styleTags),
    melodieTags: parseStringArray(v.melodieTags),
    autoTags: parseStringArray(v.autoTags),
    formations: parseStringArray(v.formations),
    notesAvailable: parseObject(v.notesAvailable, { violinschluessel: false, griffschrift: false }),
    img: v.imageUrl,
    masterVideo: { type: v.masterVideoType, url: v.masterVideoUrl },
    introVideo: v.introVideoLabel
      ? { label: v.introVideoLabel, duration: v.introVideoDuration, url: v.introVideoUrl }
      : null,
    stimmenSections: v.stimmenSections.map((s) => ({
      id: s.id,
      label: s.label,
      instrument: s.instrument,
      color: s.color,
      hasLaemuPlayer: s.hasLaemuPlayer,
      lernvideos: s.videos.map((lv) => ({ id: lv.id, label: lv.label, duration: lv.duration, videoUrl: lv.videoUrl, done: lv.done })),
      noten: s.noten.map((n) => ({ label: n.label, key: n.notenKey, price: n.price, pdfUrl: n.pdfUrl })),
      audioSamples: s.audioSamples.map((a) => ({ id: a.id, label: a.label, duration: a.duration, type: a.type, url: a.url })),
    })),
    mixerMusicians: v.mixerMusicians.map((m) => ({
      id: m.id, name: m.name, voice: m.voice, instrument: m.instrument,
      singing: m.singing ?? undefined, volume: m.volume, muted: m.muted, color: m.color,
    })),
    voices: v.voices.map((vo) => ({ id: vo.id, label: vo.label, volume: vo.volume, muted: vo.muted, color: vo.color })),
  }
}

type LessonRow = Lesson
type ModuleRow = Module & { lessons: LessonRow[] }
type CourseRow = Course & { modules: ModuleRow[] }

export function serializeCourse(c: CourseRow, instrumentSlug: string, instrumentLabel: string) {
  return {
    id: c.slug,
    dbId: c.id,
    title: c.title,
    instrumentId: instrumentSlug,
    instrumentLabel,
    emoji: c.emoji,
    level: c.level,
    teacher: c.teacherName,
    description: c.description,
    modules: c.modules.map((m) => ({
      id: m.slug,
      title: m.title,
      status: m.defaultStatus,
      lessons: m.lessons.map((l) => ({
        id: l.slug,
        title: l.title,
        duration: l.duration,
        type: l.type,
        videoUrl: l.videoUrl,
        pdfUrl: l.pdfUrl,
        textContent: l.textContent,
        completed: false,
      })),
    })),
  }
}

export function serializeInstrument(i: Instrument) {
  return { id: i.slug, label: i.label, emoji: i.emoji }
}
