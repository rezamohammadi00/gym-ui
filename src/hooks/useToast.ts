import { ref, readonly } from 'vue'

// GLOBAL SHARED STATE
const toasts = ref<
  {
    id: string
    message: string
    type: string
    dismissible: boolean
  }[]
>([])

export const useToast = () => {
  const showToast = (message: string, type = 'info', duration = 3000, dismissible = true) => {
    const toast = {
      id: crypto.randomUUID(),  // ← generate UUID
      message,
      type,
      dismissible,
    }
    toasts.value.push(toast)

    if (duration > 0) {
      setTimeout(() => {
        dismissToast(toast.id)
      }, duration)
    }
  }

  const dismissToast = (toastId: string) => {
    toasts.value = toasts.value.filter((t) => t.id !== toastId)
  }

  return {
    toasts: readonly(toasts), // readonly() makes state read‑only when returned (so components cannot mutate it accidentally)
    showToast,
    dismissToast,
  }
}
