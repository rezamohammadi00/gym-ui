<template>
  <GoogleLogin :callback="callback" class="w-full" />
  <!-- <GoogleLogin :callback="callback" class="w-full" popup-type="TOKEN">
    <button class="w-full flex items-center gap-2 btn btn-neutral">
      <img :src="google" alt="Google" class="w-5 h-5" />
      وارد با گوگل
    </button>
  </GoogleLogin> -->
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router'

// import google from '@/assets/google.svg'
import { useUserStore } from '@/stores/user'
import { api } from '@/lib/axios'
import { useToast } from '@/hooks/useToast'
import { storage } from '@/lib/utils/storage'

const { showToast } = useToast()

const userStore = useUserStore()
const router = useRouter()

const callback = async (response: { credential: string }) => {
  // This callback async will be triggered when the user selects or login to
  // his Google account from the popup
  try {
    const res = await api.post('/auth/google', {
      idToken: response.credential,
      tenantId: storage.getTenantId()?.trim() ?? '',
    })

    userStore.login(res.data.token)
    userStore.setUser(res.data.data.user)
    router.replace('/')
  } catch {
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  }
}
</script>
