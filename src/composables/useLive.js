import { onMounted, onUnmounted, ref } from 'vue'

/** Loads data now, then keeps it fresh while the page is visible. */
export function useLive(load, everyMs = 15_000) {
  const loading = ref(true)
  const error = ref('')
  let timer

  async function refresh() {
    try {
      await load()
      error.value = ''
    } catch (problem) {
      error.value = problem.message
    } finally {
      loading.value = false
    }
  }
  const tick = () => document.visibilityState === 'visible' && refresh()

  onMounted(() => {
    refresh()
    timer = setInterval(tick, everyMs)
    document.addEventListener('visibilitychange', tick)
  })
  onUnmounted(() => {
    clearInterval(timer)
    document.removeEventListener('visibilitychange', tick)
  })
  return { loading, error, refresh }
}
