<script setup>
import { computed, ref } from 'vue'
import { ChevronLeft, ChevronRight, Search } from '@lucide/vue'
import BookingRow from '@/components/BookingRow.vue'
import LoadProblem from '@/components/LoadProblem.vue'
import { useLive } from '@/composables/useLive'
import { useToast } from '@/composables/useToast'
import { api } from '@/lib/api'
import { FILTERS, search, summarize } from '@/lib/arrivals'
import { addDays, longDate, plural } from '@/lib/format'

const toast = useToast()
const today = ref('')
const date = ref('') // empty means today at the resort, which the server decides
const bookings = ref([])
const query = ref('')
const filter = ref('waiting')
const busy = ref(new Set())
let latest = 0

const { loading, error, refresh } = useLive(async () => {
  const request = ++latest
  const data = await api.bookings(date.value)
  if (request !== latest) return // a newer day was chosen, or a check-in landed, while this was loading
  today.value = data.today
  bookings.value = data.bookings
})

const shownDate = computed(() => date.value || today.value)
const isToday = computed(() => shownDate.value === today.value)
const totals = computed(() => summarize(bookings.value))
const found = computed(() => search(bookings.value, query.value))
const visible = computed(() =>
  query.value.trim()
    ? found.value
    : found.value.filter(FILTERS.find((f) => f.id === filter.value).test),
)

function go(day) {
  date.value = day === today.value ? '' : day
  bookings.value = []
  loading.value = true
  refresh()
}

async function setCheckedIn(booking, checkedIn) {
  if (busy.value.has(booking.code)) return
  busy.value.add(booking.code)
  try {
    const { booking: updated } = await api.checkIn(booking.code, checkedIn)
    latest++
    bookings.value = bookings.value.map((b) => (b.code === updated.code ? updated : b))
    toast.show(
      checkedIn
        ? `${updated.guest} checked in, ${plural(updated.partySize, 'guest')}.`
        : `Check-in undone for ${updated.guest}.`,
      checkedIn ? { action: { label: 'Undo', run: () => setCheckedIn(updated, false) } } : {},
    )
  } catch (problem) {
    toast.error(problem.message)
    refresh()
  } finally {
    busy.value.delete(booking.code)
  }
}

const emptyText = computed(() => {
  if (query.value.trim()) return `Nothing matches “${query.value.trim()}” on this day.`
  if (!bookings.value.length) return 'No bookings for this day.'
  return filter.value === 'waiting' ? 'Everyone has arrived.' : 'Nobody has checked in yet.'
})
</script>

<template>
  <div class="flex flex-wrap items-end justify-between gap-4">
    <div>
      <h1 class="title">{{ shownDate ? longDate(shownDate) : 'Arrivals' }}</h1>
      <p class="mt-1 text-soft" aria-live="polite">
        <template v-if="loading">Loading bookings…</template>
        <template v-else
          >{{ plural(totals.bookings, 'booking') }} · {{ totals.arrived }} of
          {{ plural(totals.guests, 'guest') }} checked in</template
        >
      </p>
    </div>
    <div v-if="shownDate" class="flex items-center gap-1" role="group" aria-label="Choose a day">
      <button
        type="button"
        class="grid size-11 place-items-center rounded-full hover:bg-sunken"
        aria-label="Previous day"
        @click="go(addDays(shownDate, -1))"
      >
        <ChevronLeft class="size-5" aria-hidden="true" />
      </button>
      <button type="button" class="btn btn-quiet" :disabled="isToday" @click="go(today)">
        Today
      </button>
      <button
        type="button"
        class="grid size-11 place-items-center rounded-full hover:bg-sunken"
        aria-label="Next day"
        @click="go(addDays(shownDate, 1))"
      >
        <ChevronRight class="size-5" aria-hidden="true" />
      </button>
    </div>
  </div>

  <div class="mt-5 h-2 overflow-hidden rounded-full bg-sunken" aria-hidden="true">
    <div
      class="h-full rounded-full bg-accent transition-[width] duration-500"
      :style="{ width: `${totals.guests ? (totals.arrived / totals.guests) * 100 : 0}%` }"
    ></div>
  </div>

  <LoadProblem v-if="error" :message="error" @retry="refresh" />

  <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
    <label class="relative flex-1">
      <span class="sr-only">Search by reference or initials</span>
      <Search
        class="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-soft"
        aria-hidden="true"
      />
      <input
        v-model="query"
        type="search"
        class="field pl-12"
        placeholder="Reference or initials"
        autocomplete="off"
        spellcheck="false"
      />
    </label>
    <div class="flex gap-1" role="group" aria-label="Show">
      <button
        v-for="option in FILTERS"
        :key="option.id"
        type="button"
        class="btn px-4"
        :class="filter === option.id && !query.trim() ? 'bg-sunken' : 'text-soft hover:bg-sunken'"
        :aria-pressed="filter === option.id && !query.trim()"
        @click="((filter = option.id), (query = ''))"
      >
        {{ option.label }}
        <span class="tabular-nums">{{ bookings.filter(option.test).length }}</span>
      </button>
    </div>
  </div>

  <ul
    v-if="visible.length"
    class="mt-4 divide-y divide-line rounded-2xl border border-line bg-panel"
  >
    <BookingRow
      v-for="booking in visible"
      :key="booking.code"
      :booking="booking"
      :is-today="isToday"
      :busy="busy.has(booking.code)"
      @check-in="setCheckedIn(booking, true)"
      @undo="setCheckedIn(booking, false)"
    />
  </ul>
  <p
    v-else-if="!loading && !error"
    class="mt-4 rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center text-soft"
  >
    {{ emptyText }}
  </p>
</template>
