/** Client for Dream Gate's staff API. The session is an HttpOnly cookie, so nothing here can read or store it. */

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status
  }
}

let onSignedOut = () => {}
/** Called when the server says the session has ended. */
export const whenSignedOut = (callback) => (onSignedOut = callback)

async function call(path, { method, body } = {}) {
  const write = method && { method, body: JSON.stringify(body) }
  let response
  try {
    response = await fetch(`/api/staff${path}`, {
      headers: { 'x-dream-gate': '1', 'content-type': 'application/json' },
      signal: AbortSignal.timeout(12_000),
      ...write,
    })
  } catch {
    throw new ApiError(0, "Can't reach Dream Gate. Check your connection.")
  }
  const data = await response.json().catch(() => null)
  if (response.ok && data) return data
  if (response.status === 401 && path !== '/session') onSignedOut()
  throw new ApiError(
    response.status,
    data?.error ?? "Dream Gate isn't responding. Try again in a moment.",
  )
}

export const api = {
  session: () => call('/session'),
  signIn: (username, password) =>
    call('/session', { method: 'POST', body: { username, password } }),
  signOut: () => call('/session', { method: 'DELETE', body: {} }),
  bookings: (date) => call(`/bookings${date ? `?date=${date}` : ''}`),
  checkIn: (code, checkedIn) =>
    call(`/bookings/${encodeURIComponent(code)}`, { method: 'POST', body: { checkedIn } }),
  rides: () => call('/attractions'),
  setRide: (id, status, note) =>
    call(`/attractions/${encodeURIComponent(id)}`, { method: 'PUT', body: { status, note } }),
  activity: () => call('/activity'),
}
