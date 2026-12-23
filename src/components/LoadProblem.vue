<script setup>
defineProps({ message: { type: String, required: true } })
defineEmits(['retry'])
</script>

<template>
  <div
    role="alert"
    class="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-stop-wash px-5 py-3 text-sm font-medium text-stop"
  >
    {{ message }}
    <button type="button" class="btn border border-current" @click="$emit('retry')">
      Try again
    </button>
  </div>
</template>
