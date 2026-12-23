import { ref } from 'vue'

const toasts = ref([])
let nextId = 1

const dismiss = (id) => (toasts.value = toasts.value.filter((toast) => toast.id !== id))

/** `action` is an optional `{ label, run }`, such as Undo. */
function show(message, { type = 'success', action } = {}) {
  const id = nextId++
  toasts.value = [...toasts.value.slice(-2), { id, message, type, action }]
  setTimeout(() => dismiss(id), action ? 8000 : 5000)
}

export const useToast = () => ({
  toasts,
  show,
  dismiss,
  error: (message) => show(message, { type: 'error' }),
})
