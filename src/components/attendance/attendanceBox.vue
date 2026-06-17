<script setup lang="ts">
import { ref } from 'vue'
import { IdCardLanyard } from 'lucide-vue-next'
import { api } from '@/lib/axios'
import { useToast } from '@/hooks/useToast'

const emit = defineEmits<{
  after: []
}>()

const rfid = ref('')
const inputRef = ref<HTMLInputElement | null>(null)

const successAudio = new Audio('/sounds/success.mp3')
const errorAudio = new Audio('/sounds/error.mp3')

const resetUI = () => {
  rfid.value = ''
}

const { showToast } = useToast()

const handleSubmit = async () => {
  const cardId = rfid.value.trim()
  if (!cardId) return

  try {
    await api.post('/checkIns/scan', { cardId })
    await successAudio.play()
    showToast('عملیات باموفقیت انجام شد', 'success')
    resetUI()
    emit('after')
  } catch {
    await errorAudio.play()
    showToast('خطایی رخ داده است', 'error')
    resetUI()
  }
}

const activate = () => {
  inputRef.value?.focus()
}

const unActivate = () => {
  inputRef.value?.blur()
}
</script>

<template>
  <div class="absolute left-8 top-8 hidden md:block">
    <input
      ref="inputRef"
      v-model="rfid"
      type="text"
      inputmode="none"
      class="sr-only"
      @keyup.enter="handleSubmit"
    />

    <button
      class="flex items-center justify-center w-13 h-13 rounded-full border transition-all duration-200 cursor-pointer bg-white/10 border-white/20 text-white/60 hover:bg-teal-500/20 hover:border-teal-400/60 hover:text-teal-300 hover:scale-108"
      :title="'کارت را اسکن کنید'"
      @mouseenter="activate"
      @mouseleave="unActivate"
    >
      <IdCardLanyard class="size-6" />
    </button>
  </div>
</template>
