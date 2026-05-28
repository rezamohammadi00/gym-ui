<template>
  <div class="card" v-if="!stats">
    <div class="py-10 card-body">
      <form @submit.prevent="getStats" class="space-y-4">
        <div class="md:w-96">
          <label>از تاریخ:</label>
          <DatePicker
            v-model="datetimeFrom"
            type="date"
            color="#605dff"
            format="jYYYY/jMM/jDD"
            display-format="jYYYY/jMM/jDD"
            :auto-submit="true"
            input-class="my-custom-class-name"
            class="z-50 w-full input input-bordered"
            placeholder="تاریخ شروع انتخاب کنید"
          />
        </div>
        <div>
          <label>تا تاریخ:</label>
          <DatePicker
            v-model="datetimeTo"
            type="date"
            color="#f43098"
            format="jYYYY/jMM/jDD"
            display-format="jYYYY/jMM/jDD"
            :auto-submit="true"
            input-class="my-custom-class-name"
            class="w-full input input-bordered"
            placeholder="تاریخ پایان انتخاب کنید"
          />
        </div>

        <!-- Submit -->
        <button class="mt-4 w-full btn btn-primary" :disabled="!datetimeFrom || !datetimeTo">
          نمایش
        </button>
      </form>
    </div>
  </div>
  <div class="card" v-else>
    <div class="p-0 not-only:card-body">
      <form @submit.prevent="getStats" class="space-y-4">
        <div class="flex gap-2">
          <div class="flex-1">
            <label>از تاریخ:</label>
            <DatePicker
              disabled
              v-model="datetimeFrom"
              type="date"
              color="#605dff"
              format="jYYYY/jMM/jDD"
              display-format="jYYYY/jMM/jDD"
              :auto-submit="true"
              input-class="my-custom-class-name"
              class="z-50 w-full cursor-not-allowed input input-bordered"
              placeholder="یک تاریخ برای نقطه شروع انتخاب کنید"
            />
          </div>
          <div class="flex-1">
            <label>تا تاریخ:</label>
            <DatePicker
              v-model="datetimeTo"
              disabled
              type="date"
              color="#f43098"
              format="jYYYY/jMM/jDD"
              display-format="jYYYY/jMM/jDD"
              :auto-submit="true"
              input-class="my-custom-class-name"
              class="w-full cursor-not-allowed input input-bordered"
              placeholder="یک تاریخ برای نقطه پایان انتخاب کنید"
            />
          </div>
        </div>
        <div v-for="i in stats" :key="i?.gender + i?.name">
          <label class="label">
            <span class="text-sm label-text"
              >تعداد اشتراک‌های {{ i?.name }} مربوط به
              {{ i?.gender == 'male' ? 'اقایان' : 'بانوان' }}:</span
            >
          </label>
          <input
            disabled
            :value="i?.count"
            type="text"
            class="w-full text-gray-50 bg-base-200 input input-bordered"
          />
        </div>
        <!-- Submit -->
        <button class="mt-4 w-full btn btn-neutral" @click="stats = null">
          بازگشت
          <ArrowLeft />
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import axios from 'axios'
import { ArrowLeft } from 'lucide-vue-next'

import { useToast } from '@/hooks/useToast'
import { jalaliToISO } from '@/lib/utils/jalaliToISO'

const emit = defineEmits<{
  after: []
}>()

const { showToast } = useToast()

const datetimeFrom = ref('')
const datetimeTo = ref('')

const stats = ref<any>(null)
const getStats = async () => {
  const from = jalaliToISO(datetimeFrom.value)
  const to = jalaliToISO(datetimeTo.value)

  try {
    const { data } = await axios.get(
      `${(import.meta as any).env.VITE_API_URL}/stats/subscriptions`,
      {
        headers: { authorization: `Bearer ${localStorage.getItem('token')}` },
        params: { from, to },
      },
    )

    if (data?.data?.stats?.length) {
      stats.value = data?.data?.stats
    } else {
      showToast('در این بازه آمار و ارقامی وجود ندارد', 'error')
    }
  } catch (ex) {
    showToast('خطایی رخ داده است. لطفا دوباره تلاش کنید', 'error')
  }
}
</script>
