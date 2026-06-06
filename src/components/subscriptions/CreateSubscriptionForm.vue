<template>
  <div class="card">
    <div class="w-96 card-body">
      <form @submit.prevent="createSubscription" class="space-y-6">
        <!-- Gender -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">نوع اشتراک</span>
          </label>
          <select v-model="subscriptionPlanId" class="w-full select select-bordered" required>
            <option value="">انتخاب کنید</option>
            <option
              v-for="subscriptionPlan in subscriptionPlans"
              :value="subscriptionPlan?._id"
              :key="subscriptionPlan?.id"
            >
              {{ subscriptionPlan?.name }}
            </option>
          </select>
        </div>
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
        <button class="mt-4 w-full btn btn-primary" :disabled="isPending">
          <span v-if="isPending" class="loading loading-spinner loading-sm"></span>
          {{ isPending ? 'در حال ایجاد...' : 'ایجاد' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useToast } from '@/hooks/useToast'

const emit = defineEmits(['afterCreate'])
const props = defineProps(['userId'])

const { showToast } = useToast()

const subscriptionPlanId = ref('')
const description = ref('')
const isPending = ref(false)

const resetForm = () => {
  const fields = [subscriptionPlanId, description]
  fields.forEach((f) => (f.value = ''))
}

const createSubscription = async () => {
  isPending.value = true
  try {
    const res = await fetch((import.meta as any).env.VITE_API_URL + '/subscriptions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        userId: props.userId,
        subscriptionPlanId: subscriptionPlanId.value,
        description: description.value,
      }),
    })
    const json = await res.json()

    if (json.status !== 'success') throw new Error(json.message)

    showToast('برای کاربر اشتراک ثبت شد.', 'success')
    resetForm()
    emit('afterCreate')
  } catch {
    showToast('کاربر دارای اشتراک است.', 'error')
  } finally {
    isPending.value = false
  }
}

const subscriptionPlans = ref<any[]>([])
const getSubscriptionPlans = async () => {
  try {
    const res = await fetch((import.meta as any).env.VITE_API_URL + '/subscriptionPlans', {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    const json = await res.json()
    subscriptionPlans.value = json.data.subscriptionPlans
  } catch {}
}

onMounted(() => {
  getSubscriptionPlans()
})
</script>
