<script setup>
import { computed } from 'vue'
import { RouterView, useRoute } from 'vue-router'
import AppShell from '@/components/AppShell.vue'
import ToastStack from '@/components/ToastStack.vue'

const route = useRoute()
const inConsole = computed(() => route.matched.length > 0 && !route.meta.public)
</script>

<template>
  <AppShell v-if="inConsole"><RouterView /></AppShell>
  <RouterView v-else />
  <ToastStack />
</template>
