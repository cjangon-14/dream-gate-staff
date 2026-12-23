<script setup>
import { onUnmounted, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { ClipboardList, LogOut, Ticket, Waves } from '@lucide/vue'
import BrandMark from './BrandMark.vue'
import ThemeToggle from './ThemeToggle.vue'
import { useSession } from '@/composables/useSession'
import { useToast } from '@/composables/useToast'
import { whenSignedOut } from '@/lib/api'

const links = [
  { to: '/', label: 'Arrivals', icon: Ticket },
  { to: '/rides', label: 'Rides', icon: Waves },
  { to: '/activity', label: 'Activity', icon: ClipboardList },
]

const route = useRoute()
const router = useRouter()
const { session, signOut, clear } = useSession()
const toast = useToast()
const leaving = ref(false)

whenSignedOut(() => {
  clear()
  router.replace({ name: 'login', query: { expired: '1', next: route.fullPath } })
})
onUnmounted(() => whenSignedOut(() => {}))

async function leave() {
  leaving.value = true
  try {
    await signOut()
    router.push({ name: 'login' })
  } catch (error) {
    toast.error(`You're still signed in. ${error.message}`)
  } finally {
    leaving.value = false
  }
}
</script>

<template>
  <a
    href="#main"
    class="btn btn-main sr-only z-50 focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
    >Skip to content</a
  >
  <div class="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
    <header
      class="sticky top-0 z-20 flex items-center gap-2 bg-ocean-900 px-4 py-2.5 text-white lg:h-dvh lg:flex-col lg:items-stretch lg:px-4 lg:py-6 dark:border-line dark:bg-ocean-950 dark:max-lg:border-b dark:lg:border-r"
    >
      <BrandMark class="lg:px-2" />

      <nav
        aria-label="Main"
        class="fixed inset-x-0 bottom-0 z-20 flex bg-ocean-900 pb-[env(safe-area-inset-bottom)] lg:static lg:mt-10 lg:flex-col lg:gap-1 lg:bg-transparent lg:pb-0 dark:bg-ocean-950 dark:max-lg:border-t dark:max-lg:border-line"
      >
        <RouterLink
          v-for="{ to, label, icon } in links"
          :key="to"
          :to="to"
          class="flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-bold text-white/75 transition-colors hover:text-white lg:min-h-11 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 lg:text-sm"
          exact-active-class="text-white! lg:bg-white/12"
        >
          <component
            :is="icon"
            class="size-5"
            :class="route.path === to && 'text-aqua-300'"
            aria-hidden="true"
          />
          {{ label }}
        </RouterLink>
      </nav>

      <div
        class="ml-auto flex items-center gap-1 lg:mt-auto lg:ml-0 lg:border-t lg:border-white/15 lg:pt-4"
      >
        <p class="mr-auto hidden px-2 text-sm leading-tight sm:block">
          <span class="block font-bold">{{ session?.name }}</span>
          <span class="text-white/75">{{
            session?.role === 'manager' ? 'Manager' : 'Gate host'
          }}</span>
        </p>
        <ThemeToggle />
        <button
          type="button"
          class="grid size-11 place-items-center rounded-full hover:bg-white/10"
          aria-label="Sign out"
          :disabled="leaving"
          @click="leave"
        >
          <LogOut class="size-5" aria-hidden="true" />
        </button>
      </div>
    </header>

    <main
      id="main"
      tabindex="-1"
      class="mx-auto w-full max-w-5xl px-4 pt-6 pb-28 outline-none sm:px-8 lg:pt-10 lg:pb-16"
    >
      <slot />
    </main>
  </div>
</template>
