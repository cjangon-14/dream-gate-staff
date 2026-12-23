<script setup>
import { computed, ref } from 'vue'
import LoadProblem from '@/components/LoadProblem.vue'
import RideCard from '@/components/RideCard.vue'
import { useLive } from '@/composables/useLive'
import { useSession } from '@/composables/useSession'
import { useToast } from '@/composables/useToast'
import { api } from '@/lib/api'
import { plural } from '@/lib/format'
import { CATEGORIES } from '@/lib/rides'

const { isManager } = useSession()
const toast = useToast()
const rides = ref([])
const notes = ref({})
const saving = ref('')
let latest = 0

const { loading, error, refresh } = useLive(async () => {
  const request = ++latest
  const data = await api.rides()
  if (request !== latest) return
  rides.value = data.attractions
  notes.value = data.notes
}, 30_000)

const groups = computed(() =>
  Object.entries(CATEGORIES)
    .map(([id, name]) => ({ id, name, rides: rides.value.filter((r) => r.category === id) }))
    .filter((group) => group.rides.length),
)
const openCount = computed(() => rides.value.filter((r) => r.status === 'open').length)

async function save(ride, { status, note }) {
  saving.value = ride.id
  try {
    const { attraction } = await api.setRide(ride.id, status, note)
    latest++
    rides.value = rides.value.map((r) => (r.id === attraction.id ? attraction : r))
    toast.show(`${attraction.name} updated on the guest site.`)
  } catch (problem) {
    toast.error(problem.message)
    refresh()
  } finally {
    saving.value = ''
  }
}
</script>

<template>
  <h1 class="title">Rides</h1>
  <p class="mt-1 text-soft">
    <template v-if="loading">Loading rides…</template>
    <template v-else-if="rides.length"
      >{{ openCount }} of {{ plural(rides.length, 'attraction') }} open. Changes show on the guest
      site within a few seconds and reset each day.</template
    >
  </p>
  <p v-if="!isManager" class="mt-4 rounded-xl bg-wait-wash px-4 py-3 text-sm font-medium text-wait">
    Only managers can change ride status.
  </p>
  <LoadProblem v-if="error" :message="error" @retry="refresh" />

  <section
    v-for="group in groups"
    :key="group.id"
    class="mt-8"
    :aria-labelledby="`group-${group.id}`"
  >
    <h2 :id="`group-${group.id}`" class="font-display text-xl font-medium">{{ group.name }}</h2>
    <ul class="mt-3 divide-y divide-line rounded-2xl border border-line bg-panel">
      <RideCard
        v-for="ride in group.rides"
        :key="ride.id"
        :ride="ride"
        :notes="notes"
        :editable="isManager"
        :busy="saving === ride.id"
        @save="save(ride, $event)"
      />
    </ul>
  </section>
</template>
