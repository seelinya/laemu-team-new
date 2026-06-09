// Kontrollierte Vokabulare aus dem Mitglieder-Frontend — dienen als Vorgabe
// für die Auswahlfelder in den Editoren und für das initiale Tag-Vokabular.

export const PLAN_OPTIONS = ['free', 'starter', 'pro'] as const
export const PLAN_LABELS: Record<string, string> = { free: 'Free', starter: 'Starter', pro: 'Pro' }

export const COURSE_LEVELS = ['Starter', 'Pro', 'Allgemein'] as const

export const LESSON_TYPES = ['video', 'text', 'video+text'] as const

export const MODULE_STATUS = ['completed', 'in-progress', 'not-started', 'locked'] as const

export const ART_DES_STUECKES = ['volkstuemlich', 'bekannte_melodie'] as const
export const ART_LABELS: Record<string, string> = {
  volkstuemlich: 'Volkstümlich',
  bekannte_melodie: 'Bekannte Melodie',
}

export const FORMATIONEN = ['Solo', 'Duo', 'Trio', 'Quartett', 'Kapelle'] as const

export const TEAM_ROLES = ['ADMIN', 'EDITOR'] as const

// ─── Tag-Vokabular ────────────────────────────────────────────────────────────

export const INSTRUMENTS = [
  'Schwyzerörgeli',
  'Handorgel',
  'Bassgeige',
  'Klavierbegleitung',
  'Klarinette',
] as const

export const TAKTARTEN = [
  'Schottisch',
  'Ländler',
  'Walzer',
  'Mazurka',
  'Polka',
  'Schnellpolka',
  'Stümpäli',
  'Marsch',
  'Lied',
] as const

export const STYLE_TAGS = [
  'Urchig',
  'Modern',
  'Konzertant',
  'Illgauer Stil',
  'Innerschwyzer Stil',
  'Berner Stil',
  'Bündner Stil',
] as const

export const MELODIE_TAGS = ['Schlager', 'Kinderlied', 'Weihnachtslied', 'Pop', 'Rock'] as const

export const TAG_CATEGORIES = ['STYLE', 'MELODIE', 'TAKTART', 'INSTRUMENT', 'PLAN', 'CUSTOM'] as const
export const TAG_CATEGORY_LABELS: Record<string, string> = {
  STYLE: 'Stil (volkstümlich)',
  MELODIE: 'Bekannte Melodie',
  TAKTART: 'Taktart',
  INSTRUMENT: 'Instrument',
  PLAN: 'Plan',
  CUSTOM: 'Eigene',
}
