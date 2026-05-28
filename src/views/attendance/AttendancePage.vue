<script setup lang="ts">
import axios from 'axios'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

type Status = 'idle' | 'loading' | 'success' | 'error'

const router = useRouter()

const DEFAULT_MESSAGE = 'لطفا کارت خود را نزدیک دستگاه کارت خوان کنید'

const RESET_DELAY = 3000
const FOCUS_INTERVAL = 1000

const rfid = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

const status = ref<Status>('idle')
const message = ref(DEFAULT_MESSAGE)

const isLeavingPage = ref(false)

const successAudio = new Audio('/sounds/success.mp3')

const errorAudio = new Audio('/sounds/error.mp3')

const pageClasses = computed(() => {
  const variants: Record<Status, string> = {
    idle: 'bg-base-200 text-base-content',

    loading: 'bg-warning text-warning-content',

    success: 'bg-success text-success-content',

    error: 'bg-error text-error-content',
  }

  return variants[status.value]
})

const focusInput = () => {
  inputRef.value?.focus()
}

const resetUI = () => {
  window.setTimeout(() => {
    status.value = 'idle'
    message.value = DEFAULT_MESSAGE
    rfid.value = ''

    focusInput()
  }, RESET_DELAY)
}

const handleFullscreenChange = () => {
  // user exited fullscreen
  if (!document.fullscreenElement && !isLeavingPage.value) {
    router.replace('/subscriptions')
  }
}

const handleSubmit = async () => {
  const cardId = rfid.value.trim()

  if (!cardId) return

  if (status.value === 'loading') return

  try {
    status.value = 'loading'
    message.value = 'در حال بررسی حضور...'

    const { data } = await axios.post('/check-ins/scan', {
      cardId,
    })

    status.value = 'success'
    message.value = `خوش آمدید ${data.name}`

    await successAudio.play()

    resetUI()
  } catch (error: any) {
    status.value = 'error'

    message.value = error?.response?.data?.message || 'خطایی رخ داده است'

    await errorAudio.play()

    resetUI()
  }
}

let focusInterval: ReturnType<typeof setInterval>

onMounted(async () => {
  focusInput()

  focusInterval = setInterval(() => {
    focusInput()
  }, FOCUS_INTERVAL)

  document.addEventListener('fullscreenchange', handleFullscreenChange)

  try {
    await document.documentElement.requestFullscreen()
  } catch (error) {
    console.error('Failed to enter fullscreen:', error)
  }
})

onUnmounted(async () => {
  isLeavingPage.value = true

  clearInterval(focusInterval)

  document.removeEventListener('fullscreenchange', handleFullscreenChange)

  if (document.fullscreenElement) {
    await document.exitFullscreen()
  }
})
</script>

<template>
  <div
    :class="pageClasses"
    class="flex flex-col gap-6 justify-center items-center min-h-screen transition-all duration-300"
    @click="focusInput"
  >
    <div class="flex flex-col gap-6 items-center">
      <span v-if="status === 'loading'" class="loading loading-spinner loading-lg" />

      <h1 class="px-4 max-w-3xl text-3xl font-bold text-center md:text-5xl">
        {{ message }}
      </h1>
    </div>

    <input
      ref="inputRef"
      v-model="rfid"
      autofocus
      type="text"
      class="absolute opacity-0 pointer-events-none"
      @keyup.enter="handleSubmit"
      inputmode="none"
    />
  </div>
</template>
