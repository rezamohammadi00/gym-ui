<template>
  <button
    class="gap-2 w-full shadow-lg install-button btn btn-accent btn-lg"
    @click="installPWA"
    v-if="installEvent"
  >
    <Download class="w-5 h-5 font-bold" />
    نصب برنامه
  </button>
</template>

<script setup lang="ts">
import { Download } from 'lucide-vue-next'
import { onMounted, onUnmounted, ref } from 'vue'

interface IBeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
}

// This will hold the deferred prompt event
const installEvent = ref<IBeforeInstallPromptEvent | null>(null)

const handleInstallPrompt = (e: Event) => {
  const event = e as IBeforeInstallPromptEvent

  // Prevent the default mini-infobar from appearing on mobile
  event.preventDefault()
  // Stash the event so it can be triggered later.
  installEvent.value = event
}

onMounted(() => {
  window.addEventListener('beforeinstallprompt', handleInstallPrompt)
})

onUnmounted(() => {
  window.removeEventListener('beforeinstallprompt', handleInstallPrompt)
})

const installPWA = async () => {
  if (!installEvent.value) return

  // Show the install prompt
  installEvent.value.prompt()

  // Wait for the user to respond to the prompt
  const { outcome } = await installEvent.value.userChoice

  if (outcome === 'accepted') {
    console.log('User accepted the install prompt')
  } else {
    console.log('User dismissed the install prompt')
  }

  // Clear the saved prompt since it can't be used again
  installEvent.value = null
}
</script>
