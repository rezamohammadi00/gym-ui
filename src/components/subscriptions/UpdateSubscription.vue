<template>
  <div class="card">
    <div class="card-body">
      <form @submit.prevent="updateSubscription" class="space-y-8">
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

        <!-- date -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">تاریخ اتمام:</span>
          </label>
          <DatePicker
            v-model="endAt"
            type="date"
            color="#605dff"
            format="jYYYY/jMM/jDD"
            display-format="jYYYY/jMM/jDD"
            :auto-submit="true"
            input-class="my-custom-class-name"
            class="z-50 w-full input input-bordered"
            placeholder="تاریخ اتمام را انتخاب کنید"
          />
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
          {{ isPending ? 'در حال ویرایش...' : 'ویرایش' }}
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
import { jalaliToISO } from '@/lib/utils/jalaliToISO'

type IProps = {
  id: string
  subscriptionInit: {
    subscriptionPlanId: string
    endAt: string
    isSpecial: boolean
    description: string
  }
}
const emit = defineEmits(['after'])
const props = defineProps<IProps>()

const { showToast } = useToast()

const subscriptionPlanId = ref(props?.subscriptionInit?.subscriptionPlanId ?? '')
const description = ref(props?.subscriptionInit?.description ?? '')
const isSpecial = ref(props?.subscriptionInit?.isSpecial ?? false)
const endAt = ref(
  toPersianDate(props?.subscriptionInit?.endAt ?? '', { includeYear: true, latinDigits: true }),
)

const isPending = ref(false)

const resetForm = () => {
  subscriptionPlanId.value = ''
  description.value = ''
  isSpecial.value = false
  endAt.value = ''
}

const updateSubscription = async () => {
  isPending.value = true
  try {
    await api.put(`/subscriptions/${props?.id}`, {
      subscriptionPlanId: subscriptionPlanId?.value,
      description: description?.value,
      isSpecial: isSpecial?.value,
      endAt: jalaliToISO(endAt?.value),
    })

    showToast('عملیات باموفقیت انجام شد.', 'success')
    resetForm()
    emit('after')
  } catch {
    showToast('خطایی رخ داده است.', 'error')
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
      allowedPlans.includes(i?._id),
    )
    // ------------------------------------------------------------------------------------

    subscriptionPlans.value = allowedItems
  } catch {}
}

onMounted(() => {
  getSubscriptionPlans()
})
</script>
