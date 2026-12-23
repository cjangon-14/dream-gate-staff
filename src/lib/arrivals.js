/** What a booking means to someone at the gate. */
export function arrivalState(booking, isToday) {
  if (booking.status === 2) return 'cancelled'
  if (booking.checkedInAt) return 'arrived'
  if (booking.status === 0) return 'unpaid'
  return isToday ? 'ready' : 'scheduled'
}

/** Cancelled bookings don't count towards who is expected. */
export function summarize(bookings) {
  const expected = bookings.filter((b) => b.status !== 2)
  const guests = (list) => list.reduce((sum, b) => sum + b.partySize, 0)
  return {
    bookings: expected.length,
    guests: guests(expected),
    arrived: guests(expected.filter((b) => b.checkedInAt)),
  }
}

export const FILTERS = [
  { id: 'waiting', label: 'To arrive', test: (b) => !b.checkedInAt && b.status !== 2 },
  { id: 'arrived', label: 'Checked in', test: (b) => !!b.checkedInAt },
  { id: 'all', label: 'All', test: () => true },
]

/** Matches a reference (with or without its dashes), guest initials or what was booked. */
export function search(bookings, query) {
  const words = query.trim().toLowerCase()
  if (!words) return bookings
  const compact = words.replace(/[^a-z0-9]/g, '')
  return bookings.filter(
    (b) =>
      (compact.length > 2 && b.code.toLowerCase().replace(/-/g, '').includes(compact)) ||
      b.guest.toLowerCase() === compact ||
      b.title.toLowerCase().includes(words),
  )
}
