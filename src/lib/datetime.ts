/** All dates/times in QuickServe are Pakistan Standard Time (Asia/Karachi), independent of the viewer's device. */
export const TZ = 'Asia/Karachi'
export const LOCALE = 'en-PK'

/** YYYY-MM-DD for "now" in Pakistan. */
export function todayPK(): string {
  return ymdInPK(new Date())
}

/** YYYY-MM-DD of a Date instance as seen in Pakistan. */
export function ymdInPK(d: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

/** Next `n` days starting today (PK), as YYYY-MM-DD strings. */
export function upcomingDaysPK(n: number): string[] {
  const out: string[] = []
  const base = new Date()
  for (let i = 0; i < n; i++) out.push(ymdInPK(new Date(base.getTime() + i * 86_400_000)))
  return out
}

/** Parse YYYY-MM-DD as a PK-local calendar date (noon, to avoid DST/offset edge cases). */
function fromYmd(ymd: string): Date {
  const [y, m, d] = ymd.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12 - 5)) // 12:00 PKT (UTC+5)
}

/** "Tue, 2 Sep" / with year when requested. */
export function formatDatePK(ymd: string, opts: { year?: boolean } = {}): string {
  if (!ymd) return ''
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    ...(opts.year ? { year: 'numeric' } : {}),
  }).format(fromYmd(ymd))
}

/** Short pieces for the day strip. */
export function dayParts(ymd: string): { weekday: string; day: string; month: string } {
  const d = fromYmd(ymd)
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(LOCALE, { timeZone: TZ, ...o }).format(d)
  return { weekday: f({ weekday: 'short' }), day: f({ day: 'numeric' }), month: f({ month: 'short' }) }
}

/** "HH:MM" (24h, stored) -> "h:MM AM/PM". */
export function formatTime12(hhmm: string): string {
  if (!hhmm) return ''
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${String(m).padStart(2, '0')} ${suffix}`
}

/** Bookable slots, hourly 8 AM – 8 PM, stored as 24h "HH:MM". */
export const TIME_SLOTS: string[] = Array.from({ length: 13 }, (_, i) => `${String(8 + i).padStart(2, '0')}:00`)

/** Epoch ms -> "2 Sep 2026, 3:45 PM" in PK time. */
export function formatTimestampPK(ms: number): string {
  return new Intl.DateTimeFormat(LOCALE, {
    timeZone: TZ,
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(new Date(ms))
}

/** True if the slot is already in the past (PK time) for the given date. */
export function slotIsPast(ymd: string, hhmm: string): boolean {
  if (ymd !== todayPK()) return ymd < todayPK()
  const nowH = Number(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hour: '2-digit', hour12: false }).format(new Date()))
  return Number(hhmm.split(':')[0]) <= nowH
}
