<template>
  <button
    class="gap-2 w-full shadow-lg btn btn-warning btn-lg"
    :disabled="isSubscribing || isSubscribed"
    @click="subscribeToPush"
  >
    {{
      isSubscribed
        ? 'اعلان‌ها فعال است'
        : isSubscribing
          ? 'در حال فعال‌سازی...'
          : 'برای روشن کردن گرفتن اعلان کلیک کنید'
    }}
  </button>
  <p v-if="errorMessage" class="text-error text-sm mt-2">{{ errorMessage }}</p>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { api } from '@/lib/axios'

const isSubscribing = ref(false)
const isSubscribed = ref(false)
const errorMessage = ref('')

onMounted(async () => {
  if (!('serviceWorker' in navigator)) return
  const registration = await navigator.serviceWorker.ready
  const existingSubscription = await registration.pushManager.getSubscription()
  isSubscribed.value = !!existingSubscription
})

async function getVapidPublicKey(): Promise<string> {
  const { data } = await api.get('/pushSubscriptions/public-key')
  if (!data.publicKey) throw new Error('کلید عمومی دریافت نشد')
  return data.publicKey
}

function urlBase64ToUint8Array(base64String: string) {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = atob(base64)
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)))
}

async function subscribeToPush() {
  errorMessage.value = ''
  isSubscribing.value = true

  try {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) {
      throw new Error('این مرورگر از اعلان‌ها پشتیبانی نمی‌کند')
    }

    const permission = await Notification.requestPermission()
    if (permission !== 'granted') {
      throw new Error('اجازه ارسال اعلان داده نشد')
    }

    const registration = await navigator.serviceWorker.ready
    const publicKey = await getVapidPublicKey()

    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey),
    })

    await api.post('/pushSubscriptions', subscription.toJSON())
    isSubscribed.value = true
  } catch (err) {
    errorMessage.value = err instanceof Error ? err.message : 'خطا در فعال‌سازی اعلان'
    console.error('push subscription failed:', err)
  } finally {
    isSubscribing.value = false
  }
}
</script>
