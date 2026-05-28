<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { RouterView } from 'vue-router'

import TheBottomNav from '@/components/layout/TheBottomNav.vue'
import BaseToast from '@/components/UI/BaseToast.vue'
import { useUserStore } from '@/stores/user'
import { useToast } from '@/hooks/useToast'

const userStore = useUserStore()
const route = useRoute()

const { toasts, dismissToast } = useToast()

const shouldShowBottomBar = computed(() => {
  const isLoggedIn = userStore.isLoggedIn
  const role = userStore?.user?.role
  return isLoggedIn && role !== 'member' && !['Attendance'].includes(route.name as string)
})
</script>

<template>
  <RouterView />

  <TheBottomNav v-if="shouldShowBottomBar" />

  <div class="toast toast-top toast-start z-9999">
    <BaseToast
      v-for="t in toasts"
      :key="t.id"
      :message="t.message"
      :type="t.type as any"
      :dismissible="t.dismissible"
      @dismiss="dismissToast(t.id)"
    />
  </div>
</template>

<style>
.my-custom-class-name {
  border: 0 !important;
}

.vpd-input-group {
  width: 100%;
}

.vpd-body {
  background-color: #1d232a !important;
}

.vpd-icon-btn {
  background-color: inherit !important;
}
</style>
