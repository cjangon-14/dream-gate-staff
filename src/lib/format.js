/** Times are always the resort's, wherever the console is opened. */
const zone = { timeZone: 'Asia/Manila' }

export const time = (iso) =>
  new Date(iso).toLocaleTimeString('en-GB', { ...zone, hour: '2-digit', minute: '2-digit' })
export const dayOf = (iso) => new Date(iso).toLocaleDateString('en-CA', zone)
export const peso = (amount) => `₱${amount.toLocaleString('en-PH')}`
export const plural = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`

/** `key` is a "YYYY-MM-DD" date, which has no time zone. */
export const longDate = (key) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString('en-GB', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

export function addDays(key, days) {
  const date = new Date(`${key}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
