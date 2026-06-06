<template>
  <div class="card">
    <div class="w-96 card-body">
      <form @submit.prevent="update" class="space-y-6">
        <div class="form-control">
          <label class="label">
            <span class="label-text">توضیحات<sup class="text-[10px]"> (اختیاری)</sup></span>
          </label>
          <textarea v-model="description" class="w-full textarea textarea-bordered min-h-20" />
          <div class="label w-full text-wrap opacity-80 text-xs mt-px">
            ⚠️اگر برای اشتراک توضیحات بنویسید در جدول اشتراک‌ها و حاضرین ان ردیف رنگی میشود.
          </div>
        </div>

        <!-- Submit -->
        <button
          class="mt-4 w-full btn btn-primary"
          :disabled="isPending || description === descriptionInit || role === 'assistant'"
        >
          <span v-if="isPending" class="loading loading-spinner loading-sm"></span>
          {{ isPending ? 'در حال ویرایش...' : 'ویرایش' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from '@/hooks/useToast'
import { useUserStore } from '@/stores/user'

type IProps = {
  id: string
  descriptionInit: string
}
const props = defineProps<IProps>()
const emit = defineEmits(['afterCreate'])

const userStore = useUserStore()
const role = userStore?.user?.role

const { showToast } = useToast()

const description = ref(props.descriptionInit)
const isPending = ref(false)

const resetForm = () => {
  const fields = [description]
  fields.forEach((f) => (f.value = ''))
}

const update = async () => {
  isPending.value = true
  try {
    const res = await fetch((import.meta as any).env.VITE_API_URL + '/subscriptions/' + props.id, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        description: description.value,
      }),
    })
    const json = await res.json()

    if (json.status !== 'success') throw new Error(json.message)

    showToast('عملیات باموفقیت انجام شد.', 'success')
    resetForm()
    emit('afterCreate')
  } catch {
    showToast('خطایی رخ داده است.', 'error')
  } finally {
    isPending.value = false
  }
}
</script>
