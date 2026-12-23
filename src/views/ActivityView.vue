<script setup>
import { computed, ref } from 'vue'
import LoadProblem from '@/components/LoadProblem.vue'
import { useLive } from '@/composables/useLive'
import { api } from '@/lib/api'
import { dayOf, longDate, time } from '@/lib/format'
import { RIDE_STATUS } from '@/lib/rides'

const entries = ref([])
const { loading, error, refresh } = useLive(async () => {
  entries.value = (await api.activity()).activity
})

function describe({ action, subject }) {
  const status = /^set to (.+)$/.exec(action)?.[1]
  return status
    ? `set ${subject} to “${RIDE_STATUS[status]?.label ?? status}”`
    : `${action} ${subject}`
}

const days = computed(() => {
  const groups = new Map()
  for (const entry of entries.value) {
    const day = dayOf(entry.at)
    groups.set(day, [...(groups.get(day) ?? []), entry])
  }
  return [...groups]
})
</script>

<template>
  <h1 class="title">Activity</h1>
  <p class="mt-1 text-soft">
    {{
      loading ? 'Loading activity…' : 'The latest 50 changes by staff. Entries are kept for 7 days.'
    }}
  </p>
  <LoadProblem v-if="error" :message="error" @retry="refresh" />

  <section v-for="[day, list] in days" :key="day" class="mt-8" :aria-label="longDate(day)">
    <h2 class="font-display text-xl font-medium">{{ longDate(day) }}</h2>
    <ol class="mt-3 divide-y divide-line rounded-2xl border border-line bg-panel">
      <li v-for="entry in list" :key="entry.id" class="flex gap-5 px-4 py-3.5 sm:px-6">
        <time :datetime="entry.at" class="font-mono text-sm leading-6 text-soft">{{
          time(entry.at)
        }}</time>
        <p>
          <strong class="font-bold">{{ entry.username }}</strong> {{ describe(entry) }}
        </p>
      </li>
    </ol>
  </section>
  <p
    v-if="!loading && !error && !entries.length"
    class="mt-6 rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center text-soft"
  >
    Nothing yet. Check-ins and ride changes will show up here.
  </p>
</template>
