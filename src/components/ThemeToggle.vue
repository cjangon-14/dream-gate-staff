<script setup>
import { ref } from 'vue'
import { Moon, Sun } from '@lucide/vue'

const dark = ref(document.documentElement.classList.contains('dark'))

function toggle() {
  dark.value = !dark.value
  document.documentElement.classList.toggle('dark', dark.value)
  localStorage.setItem('theme', dark.value ? 'dark' : 'light')
}
</script>

<template>
  <button
    type="button"
    class="grid size-11 place-items-center rounded-full hover:bg-white/10"
    :aria-label="dark ? 'Use light theme' : 'Use dark theme'"
    @click="toggle"
  >
    <Sun v-if="dark" class="size-5" aria-hidden="true" />
    <Moon v-else class="size-5" aria-hidden="true" />
  </button>
</template>
