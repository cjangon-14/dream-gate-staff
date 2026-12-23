<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Eye, EyeOff } from '@lucide/vue'
import BrandMark from '@/components/BrandMark.vue'
import { useSession } from '@/composables/useSession'

// Public on purpose: this is a demo. Dream Gate limits what these accounts can see and do.
const DEMO_PASSWORD = 'tropical-demo'
const DEMO = [
  { username: 'manager', label: 'Manager', can: 'Check guests in and change rides' },
  { username: 'gate', label: 'Gate host', can: 'Check guests in' },
]

const route = useRoute()
const router = useRouter()
const { signIn } = useSession()

const username = ref('')
const password = ref('')
const visible = ref(false)
const error = ref('')
const busy = ref(false)

async function submit(name = username.value, secret = password.value) {
  if (!name.trim() || !secret) {
    error.value = 'Enter your username and password.'
    return
  }
  busy.value = true
  error.value = ''
  try {
    await signIn(name, secret)
    const next = String(route.query.next ?? '/')
    await router.replace(/^\/(?![/\\])/.test(next) ? next : '/')
  } catch (problem) {
    error.value = problem.message
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="grid min-h-dvh lg:grid-cols-2">
    <section
      class="relative flex flex-col overflow-hidden bg-ocean-900 px-6 py-6 text-white sm:px-12 lg:justify-between lg:py-12"
    >
      <BrandMark />
      <div class="relative mt-8 max-w-md lg:mt-0 lg:pb-40">
        <h1 class="font-display text-4xl leading-tight font-medium tracking-tight lg:text-6xl">
          Welcome to the front gate.
        </h1>
        <p class="mt-4 text-white/85 lg:text-lg">
          See who's arriving, check them in, and keep ride status up to date for guests.
        </p>
      </div>
      <svg
        viewBox="0 0 600 200"
        preserveAspectRatio="none"
        class="absolute inset-x-0 bottom-0 hidden h-44 w-full lg:block"
        fill="none"
        stroke-width="3"
        aria-hidden="true"
      >
        <path
          v-for="i in 5"
          :key="i"
          :d="`M-20 ${40 + i * 30} q50 -26 100 0 t100 0 t100 0 t100 0 t100 0 t100 0 t100 0`"
          :class="i === 2 ? 'stroke-coral-500' : 'stroke-aqua-300'"
          :opacity="i === 2 ? 1 : 0.65 - i * 0.1"
        />
      </svg>
    </section>

    <main class="flex items-center px-6 py-10 sm:px-12">
      <div class="mx-auto w-full max-w-sm">
        <h2 class="font-display text-3xl font-medium">Sign in</h2>
        <p
          v-if="route.query.expired"
          class="mt-3 rounded-xl bg-wait-wash px-4 py-3 text-sm font-medium text-wait"
        >
          Your session ended. Sign in again to carry on.
        </p>

        <form class="mt-6 space-y-4" novalidate @submit.prevent="submit()">
          <label class="block text-sm font-bold"
            >Username<input
              v-model="username"
              class="field mt-1.5 font-normal"
              autocomplete="username"
              autocapitalize="none"
              spellcheck="false"
          /></label>
          <div>
            <label for="password" class="text-sm font-bold">Password</label>
            <div class="relative mt-1.5">
              <input
                id="password"
                v-model="password"
                :type="visible ? 'text' : 'password'"
                class="field pr-14"
                autocomplete="current-password"
              />
              <button
                type="button"
                class="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-xl"
                :aria-label="visible ? 'Hide password' : 'Show password'"
                @click="visible = !visible"
              >
                <component :is="visible ? EyeOff : Eye" class="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p
            v-if="error"
            role="alert"
            class="rounded-xl bg-stop-wash px-4 py-3 text-sm font-medium text-stop"
          >
            {{ error }}
          </p>
          <button type="submit" class="btn btn-main w-full" :disabled="busy">
            {{ busy ? 'Signing in…' : 'Sign in' }}
          </button>
        </form>

        <section class="mt-10 border-t border-line pt-6" aria-labelledby="demo-title">
          <h3 id="demo-title" class="font-bold">Just looking around?</h3>
          <p class="mt-1 text-sm text-soft">
            Dream Gate is a fictional resort. Try the console as:
          </p>
          <div class="mt-3 grid gap-2">
            <button
              v-for="account in DEMO"
              :key="account.username"
              type="button"
              class="rounded-2xl border border-line-strong px-4 py-3 text-left hover:bg-sunken"
              :disabled="busy"
              @click="submit(account.username, DEMO_PASSWORD)"
            >
              <span class="block font-bold">{{ account.label }}</span>
              <span class="text-sm text-soft">{{ account.can }}</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  </div>
</template>
