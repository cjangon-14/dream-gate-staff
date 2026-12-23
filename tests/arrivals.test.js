import assert from 'node:assert/strict'
import test from 'node:test'
import { FILTERS, arrivalState, search, summarize } from '../src/lib/arrivals.js'
import { addDays, longDate, time } from '../src/lib/format.js'

const booking = (over) => ({
  code: 'DG-ABCD2345',
  guest: 'MS',
  title: 'Day Pass',
  partySize: 2,
  status: 1,
  checkedInAt: null,
  ...over,
})
const at = '2026-12-22T23:26:00Z'

test('only a paid booking for today is ready to check in', () => {
  assert.equal(arrivalState(booking(), true), 'ready')
  assert.equal(arrivalState(booking(), false), 'scheduled')
  assert.equal(arrivalState(booking({ status: 0 }), true), 'unpaid')
  assert.equal(arrivalState(booking({ status: 2 }), true), 'cancelled')
  assert.equal(arrivalState(booking({ checkedInAt: at }), true), 'arrived')
})

test('cancelled bookings are left out of the totals', () => {
  const list = [
    booking(),
    booking({ partySize: 3, checkedInAt: at }),
    booking({ partySize: 9, status: 2 }),
  ]
  assert.deepEqual(summarize(list), { bookings: 2, guests: 5, arrived: 3 })
  assert.deepEqual(
    FILTERS.map((f) => list.filter(f.test).length),
    [1, 1, 3],
  )
})

test('search finds references, initials and products', () => {
  const list = [booking(), booking({ code: 'DG-ZZZZ9999', guest: 'AR', title: 'Lagoon Cabana' })]
  const found = (query) => search(list, query).map((b) => b.guest)
  assert.deepEqual(found('dg-abcd'), ['MS'])
  assert.deepEqual(found(' ABCD 2345 '), ['MS'])
  assert.deepEqual(found('ar'), ['AR'])
  assert.deepEqual(found('cabana'), ['AR'])
  assert.deepEqual(found('nobody'), [])
  assert.equal(found('').length, 2)
})

test('dates and times are the resort’s', () => {
  assert.equal(time(at), '07:26')
  assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(longDate('2026-12-23'), 'Wednesday 23 December')
})
