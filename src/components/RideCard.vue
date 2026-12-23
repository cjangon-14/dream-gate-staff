<script setup>
import { computed, ref } from 'vue'
import { RIDE_STATUS } from '@/lib/rides'

const props = defineProps({
  ride: { type: Object, required: true },
  notes: { type: Object, required: true },
  editable: { type: Boolean, required: true },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['save'])

const editing = ref(false)
const status = ref('open')
const note = ref('')
const current = computed(() => RIDE_STATUS[props.ride.status])

function open() {
  status.value = props.ride.status
  note.value = props.ride.note ?? ''
  editing.value = true
}
function choose(next) {
  status.value = next
  note.value = props.notes[next][0] ?? ''
}
function save() {
  emit('save', { status: status.value, note: note.value || null })
  editing.value = false
}
</script>

<template>
  <li class="px-4 py-4 sm:px-6">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <h3 class="min-w-0 flex-1 text-lg font-bold">{{ ride.name }}</h3>
      <span class="badge" :class="current.class">{{ ride.note ?? current.label }}</span>
      <button
        v-if="editable && !editing"
        type="button"
        class="btn btn-quiet"
        :disabled="busy"
        @click="open"
      >
        {{ busy ? 'Saving…' : 'Change' }}<span class="sr-only"> {{ ride.name }}</span>
      </button>
    </div>

    <form v-if="editing" class="mt-4 rounded-2xl bg-sunken p-4" @submit.prevent="save">
      <fieldset>
        <legend class="text-sm font-bold">Status shown to guests</legend>
        <div class="mt-2 flex flex-wrap gap-2">
          <label
            v-for="(option, id) in RIDE_STATUS"
            :key="id"
            class="btn cursor-pointer border has-checked:border-action has-checked:bg-action has-checked:text-on-action has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            :class="status !== id && 'border-line-strong bg-panel'"
          >
            <input
              type="radio"
              class="sr-only"
              :name="`status-${ride.id}`"
              :value="id"
              :checked="status === id"
              @change="choose(id)"
            />{{ option.label }}
          </label>
        </div>
      </fieldset>
      <label v-if="notes[status].length" class="mt-4 block text-sm font-bold">
        Reason
        <select v-model="note" class="field mt-2 font-normal">
          <option v-for="text in notes[status]" :key="text">{{ text }}</option>
          <option value="">No reason</option>
        </select>
      </label>
      <div class="mt-4 flex gap-2">
        <button type="submit" class="btn btn-main">Update ride</button>
        <button type="button" class="btn" @click="editing = false">Cancel</button>
      </div>
    </form>
  </li>
</template>
