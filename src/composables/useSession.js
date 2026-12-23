import { computed, ref } from 'vue'
import { api } from '@/lib/api'

const session = ref(null)
let loading

export function useSession() {
  return {
    session,
    isManager: computed(() => session.value?.role === 'manager'),
    /** Asks the server once who is signed in. A failure is retried on the next navigation. */
    load() {
      loading ??= api
        .session()
        .then((data) => (session.value = data.session))
        .catch(() => (loading = undefined))
      return loading
    },
    async signIn(username, password) {
      session.value = (await api.signIn(username, password)).session
    },
    async signOut() {
      await api.signOut()
      session.value = null
    },
    clear: () => (session.value = null),
  }
}
