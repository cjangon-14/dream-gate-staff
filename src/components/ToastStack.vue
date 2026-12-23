<script setup>
import { X } from '@lucide/vue'
import { useToast } from '@/composables/useToast'

const { toasts, dismiss } = useToast()

function run(toast) {
  dismiss(toast.id)
  toast.action.run()
}
</script>

<template>
  <div
    class="pointer-events-none fixed inset-x-4 bottom-20 z-40 flex flex-col items-center gap-2 lg:bottom-6"
    role="status"
    aria-live="polite"
  >
    <TransitionGroup name="toast">
      <div
        v-for="toast in toasts"
        :key="toast.id"
        class="pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl py-1.5 pr-1.5 pl-5 text-sm font-medium text-white shadow-xl"
        :class="
          toast.type === 'error' ? 'bg-[#8f2f1c]' : 'bg-ocean-950 dark:border dark:border-line'
        "
      >
        <span class="flex-1 py-2">{{ toast.message }}</span>
        <button
          v-if="toast.action"
          type="button"
          class="min-h-11 rounded-full px-3 font-bold text-aqua-300 hover:bg-white/10"
          @click="run(toast)"
        >
          {{ toast.action.label }}
        </button>
        <button
          type="button"
          class="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/10"
          aria-label="Dismiss"
          @click="dismiss(toast.id)"
        >
          <X class="size-4" aria-hidden="true" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.2s,
    transform 0.2s;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(0.75rem);
}
</style>
