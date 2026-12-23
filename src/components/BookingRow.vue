<script setup>
import { computed } from 'vue'
import { BedDouble, Check, Sun, Tent } from '@lucide/vue'
import { arrivalState } from '@/lib/arrivals'
import { peso, plural, time } from '@/lib/format'

const props = defineProps({
  booking: { type: Object, required: true },
  isToday: { type: Boolean, required: true },
  busy: { type: Boolean, default: false },
})
defineEmits(['check-in', 'undo'])

const ICONS = { 'day-pass': Sun, cabana: Tent, stay: BedDouble }
const NOTES = {
  unpaid: { text: 'Awaiting payment', class: 'bg-wait-wash text-wait' },
  cancelled: { text: 'Cancelled', class: 'bg-stop-wash text-stop' },
}
const state = computed(() => arrivalState(props.booking, props.isToday))
const detail = computed(
  () => props.booking.facts.find((f) => ['Time', 'Hours', 'Length'].includes(f.label))?.value,
)
</script>

<template>
  <li
    class="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-4 sm:px-6"
    :class="state === 'cancelled' && 'text-soft'"
  >
    <component :is="ICONS[booking.kind]" class="size-6 shrink-0 text-accent" aria-hidden="true" />
    <div class="min-w-0 flex-1">
      <p class="flex flex-wrap items-baseline gap-x-2.5">
        <span class="text-lg font-bold">{{ booking.guest }}</span>
        <span class="text-soft">party of {{ booking.partySize }}</span>
      </p>
      <p>
        {{ booking.title }}<span v-if="detail" class="text-soft"> · {{ detail }}</span>
      </p>
      <p class="mt-0.5 font-mono text-sm text-soft">{{ booking.code }}</p>
    </div>

    <div class="flex items-center gap-3 max-sm:w-full max-sm:justify-between max-sm:pl-10">
      <span
        v-if="booking.payOnArrival && state !== 'cancelled' && state !== 'arrived'"
        class="badge bg-wait-wash text-wait"
        >Collect {{ peso(booking.total) }}</span
      >
      <span v-if="NOTES[state]" class="badge" :class="NOTES[state].class">{{
        NOTES[state].text
      }}</span>
      <template v-if="state === 'arrived'">
        <span class="badge gap-1 bg-good-wash text-good"
          ><Check class="size-3.5" aria-hidden="true" />In at {{ time(booking.checkedInAt) }}</span
        >
        <button
          v-if="isToday"
          type="button"
          class="min-h-11 px-2 text-sm font-bold underline underline-offset-4"
          :disabled="busy"
          @click="$emit('undo')"
        >
          Undo<span class="sr-only"> check-in for {{ booking.guest }}, {{ booking.code }}</span>
        </button>
      </template>
      <button
        v-if="state === 'ready'"
        type="button"
        class="btn btn-main max-sm:ml-auto"
        :disabled="busy"
        @click="$emit('check-in')"
      >
        {{ busy ? 'Checking in…' : 'Check in'
        }}<span class="sr-only">
          {{ booking.guest }}, {{ plural(booking.partySize, 'guest') }}, {{ booking.code }}</span
        >
      </button>
    </div>
  </li>
</template>
