<template>
  <div class="card">
    <div class="w-96 card-body flex flex-col gap-2">
      <span class="label-text"
        >ایا میخواهید بعد از لغو اشتراک، در بخش امار و ارقام این اشتراک باقی بماند؟</span
      >
      <div class="flex gap-2 flex-1">
        <button
          v-if="isPending"
          class="mt-4 w-full btn btn-sm btn-primary btn-outline flex-1"
          :disabled="isPending"
        >
          <span class="loading loading-spinner loading-sm"></span>
          در حال لغو...
        </button>
        <template v-else>
          <button class="mt-4 btn btn-primary btn-sm flex-1" @click="deleteSubscription(true)">
            بله
          </button>
          <button
            class="mt-4 w-full btn btn-sm btn-primary btn-outline flex-1"
            @click="deleteSubscription(false)"
          >
            خیر
          </button>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { useToast } from '@/hooks/useToast'
import { api } from '@/lib/axios'

const emit = defineEmits(['afterDelete'])

type IProps = {
  id: string
}
const props = defineProps<IProps>()

const { showToast } = useToast()

const isPending = ref(false)
const deleteSubscription = async (isSoft: boolean) => {
  isPending.value = true
  try {
    await api.delete(`/subscriptions/${props.id}?isSoft=${isSoft}`)
    showToast('اشتراک کاربر باموفقیت لغو شد.', 'success')
    emit('afterDelete')
  } catch {
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  } finally {
    isPending.value = false
  }
}
</script>
