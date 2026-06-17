<script setup lang="ts">
import { ref } from 'vue'
import { IdCardLanyard } from 'lucide-vue-next'

import { api } from '@/lib/axios'
import { useToast } from '@/hooks/useToast'

const emit = defineEmits<{
  after: []
}>()

type Status = 'idle' | 'loading' | 'success' | 'error'

const DEFAULT_MESSAGE = ''

const rfid = ref('')
const status = ref<Status>('idle')
const message = ref(DEFAULT_MESSAGE)
const inputRef = ref<HTMLInputElement | null>(null)

const successAudio = new Audio('/sounds/success.mp3')
const errorAudio = new Audio('/sounds/error.mp3')

const resetUI = () => {
  status.value = 'idle'
  message.value = DEFAULT_MESSAGE
  rfid.value = ''
}

const { showToast } = useToast()

const handleSubmit = async () => {
  const cardId = rfid.value.trim()

  if (!cardId) return
  if (status.value === 'loading') return

  try {
    status.value = 'loading'
    message.value = 'در حال بررسی ...'

    await api.post('/checkIns/scan', { cardId })

    status.value = 'success'
    message.value = 'عملیات باموفقیت انجام شد'

    showToast('عملیات باموفقیت انجام شد', 'success')
    await successAudio.play()

    resetUI()
    emit('after')
  } catch {
    message.value = 'خطایی رخ داده است'
    status.value = 'error'
    await errorAudio.play()
    showToast('خطایی رخ داده است', 'error')

    resetUI()
  }
}

const focusInput = () => {
  inputRef.value?.focus()
}
</script>

<template>
  <div class="absolute left-8 top-11">
    <!-- Hidden input: invisible but still receives keyboard events when focused -->
    <input
      ref="inputRef"
      v-model="rfid"
      type="text"
      inputmode="none"
      class="sr-only"
      @keyup.enter="handleSubmit"
    />

    <!-- Icon triggers focus on hover -->
    <IdCardLanyard
      class="cursor-pointer text-base-100 size-6 hover:animate-bounce hover:size-12 translate-0.5 hidden md:block"
      @mouseenter="focusInput"
      @click="focusInput"
    />
  </div>
</template>
