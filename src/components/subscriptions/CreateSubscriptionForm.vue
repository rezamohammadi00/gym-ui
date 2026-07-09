<template>
  <div class="card">
    <div class="card-body">
      <form @submit.prevent="createSubscription" class="space-y-8">
        <!-- plan -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">- نوع اشتراک:</span>
          </label>
          <select v-model="subscriptionPlanId" class="w-full select select-bordered" required>
            <option value="">انتخاب کنید</option>
            <option
              v-for="subscriptionPlan in subscriptionPlans"
              :value="subscriptionPlan?._id"
              :key="subscriptionPlan?._id"
            >
              {{ subscriptionPlan?.name }}
            </option>
          </select>
        </div>

        <!-- visitCount Range Slider -->
        <div class="form-control" dir="rtl">
          <label class="label block">
            <span class="label-text">- تاریخ اتمام:</span>
            <span class="text-primary mr-1">{{
              toPersianDate(new Date(Date.now() + (visitCount - 1) * 24 * 60 * 60 * 1000))
            }}</span>
          </label>
          <input
            type="range"
            v-model.number="visitCount"
            min="1"
            max="31"
            class="range range-primary range-xs w-full"
            step="1"
          />
          <div class="flex justify-between text-xs px-1 mt-1 opacity-60">
            <span>{{ toPersianDate(new Date()) }} (روزانه)</span>
            <span> {{ toPersianDate(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000)) }}</span>
            <span>
              {{ toPersianDate(new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)) }} (ماهانه)</span
            >
          </div>
        </div>

        <!-- isSpecial Checkbox -->
        <div class="form-control">
          <label class="label cursor-pointer justify-start">
            <span class="label-text">- ایا میخواهید اشتراک ویژه باشد؟</span>
            <input
              type="checkbox"
              v-model="isSpecial"
              class="checkbox checkbox-primary checkbox-sm"
            />
          </label>
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">- توضیحات:<sup class="text-[10px]"> (اختیاری)</sup></span>
          </label>
          <textarea v-model="description" class="w-full textarea textarea-bordered min-h-20" />
          <div class="label w-full text-wrap opacity-80 text-xs mt-px">
            ⚠️اگر برای اشتراک توضیحات بنویسید در جدول اشتراک‌ها (فعال و تمام شده) و حاضرین ، ان ردیف
            رنگی میشود.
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
import { api } from '@/lib/axios'
import type { ISubscriptionPlan } from '@/types/subscriptionPlan'
import { toPersianDate } from '@/lib/utils/persianDate'

const emit = defineEmits(['afterCreate'])
const props = defineProps(['userId'])

const { showToast } = useToast()

const subscriptionPlanId = ref('')
const description = ref('')
const isSpecial = ref(false)
const visitCount = ref(31)

const isPending = ref(false)

const resetForm = () => {
  subscriptionPlanId.value = ''
  description.value = ''
  isSpecial.value = false
  visitCount.value = 31
}

const createSubscription = async () => {
  isPending.value = true
  try {
    await api.post('/subscriptions', {
      userId: props.userId,
      subscriptionPlanId: subscriptionPlanId.value,
      description: description.value,
      isSpecial: isSpecial.value,
      visitCount: visitCount.value,
    })

    showToast('برای کاربر اشتراک ثبت شد.', 'success')
    resetForm()
    emit('afterCreate')
  } catch {
    showToast('کاربر دارای اشتراک است.', 'error')
  } finally {
    isPending.value = false
  }
}

const subscriptionPlans = ref<ISubscriptionPlan[]>([])
const getSubscriptionPlans = async () => {
  try {
    const res = await api.get('/subscriptionPlans')

    //TODO: remove the below code
    const allowedPlans = [
      '6a356343d691ce8c30013061',
      '6a359ebe3a0f35c51c39f0f6',
      // '6a35a0793a0f35c51c39f0f7',
    ]
    const allowedItems = res.data.data.subscriptionPlans?.filter((i: ISubscriptionPlan) =>
      allowedPlans.includes(i._id),
    )
    // ------------------------------------------------------------------------------------

    subscriptionPlans.value = allowedItems
    subscriptionPlanId.value = allowedItems?.[1]?._id
  } catch {}
}

onMounted(() => {
  getSubscriptionPlans()
})
</script>
