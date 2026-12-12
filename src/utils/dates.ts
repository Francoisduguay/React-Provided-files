// Semaines ISO 8601 (AAAA-Www) et dates locales, calculées comme côté serveur (IsoWeeks).

const DAY = 86_400_000

/** Semaine ISO contenant la date, ex. 2026-W50. */
export function isoWeekOf(date: Date): string {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const day = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - day)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const week = Math.ceil(((d.getTime() - yearStart.getTime()) / DAY + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
}

/** Lundi 0 h (heure locale) d'une semaine ISO. */
export function mondayOf(week: string): Date {
  const m = /^(\d{4})-W(\d{2})$/.exec(week)
  if (!m) throw new Error(`Semaine invalide : ${week} (format attendu AAAA-Www)`)
  const jan4 = new Date(Number(m[1]), 0, 4)
  const monday = new Date(jan4)
  monday.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7) + (Number(m[2]) - 1) * 7)
  monday.setHours(0, 0, 0, 0)
  return monday
}

/** Semaine décalée de n semaines (n négatif : vers le passé). */
export function shiftWeek(week: string, n: number): string {
  return isoWeekOf(new Date(mondayOf(week).getTime() + n * 7 * DAY + 12 * 3_600_000))
}

/** Date ISO → valeur d'un <input type="datetime-local"> (heure locale, à la minute). */
export function toLocalInput(iso: string): string {
  const d = new Date(iso)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)
}

/** Heure locale « 09:00 ». */
export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}
