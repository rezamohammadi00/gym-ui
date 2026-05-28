<template>
  <div class="card">
    <div class="w-96 card-body">
      <form @submit.prevent="createSubscription" class="space-y-4">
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

        <!-- Submit -->
        <button class="mt-4 w-full btn btn-primary">ایجاد</button>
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

const resetForm = () => {
  const fields = [subscriptionPlanId]
  fields.forEach((f) => (f.value = ''))
}

const createSubscription = async () => {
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
      }),
    })
    const json = await res.json()

    if (json.status !== 'success') throw new Error(json.message)

    showToast('برای کاربر اشتراک ثبت شد.', 'success')
    resetForm()
    emit('afterCreate')
  } catch (ex) {
    console.log('Error💥:', ex)
    showToast('کاربر دارای اشتراک است.', 'error', 4000)
  }
}

const subscriptionPlans = ref<any[]>([])
const getSubscriptionPlans = async () => {
  // isError.value = false
  // isPending.value = true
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
  } catch (ex) {
    // isError.value = true
    console.log('Error💥:', ex)
  } finally {
    // isPending.value = false
  }
}

onMounted(() => {
  getSubscriptionPlans()
})
</script>
