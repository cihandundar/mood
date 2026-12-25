// All day keys (YYYY-MM-DD) are in the user's local time zone, while the
// database stores UTC timestamps. Use these helpers to convert between them.

export function getDateKey(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// new Date('YYYY-MM-DD') parses as UTC midnight; this parses as local midnight.
export function parseDateKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(year, month - 1, day)
}

// UTC bounds of a local day: start is inclusive, end is exclusive.
export function getDayRange(dateKey: string): { start: string; end: string } {
  const start = parseDateKey(dateKey)
  const end = new Date(start)
  end.setDate(end.getDate() + 1)
  return { start: start.toISOString(), end: end.toISOString() }
}
