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

// This will hold the deferred prompt event
const installEvent = ref<any>(null)

const handleInstallPrompt = (e: any) => {
  // Prevent the default mini-infobar from appearing on mobile
  e.preventDefault()
  // Stash the event so it can be triggered later.
  installEvent.value = e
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
