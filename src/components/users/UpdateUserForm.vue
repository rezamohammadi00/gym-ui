<template>
  <div class="card">
    <div class="p-0 card-body">
      <form @submit.prevent="updateUser" class="space-y-4">
        <!-- First & Last Name -->
        <div class="grid grid-cols-2 gap-2">
          <div class="form-control">
            <label class="label">
              <span class="label-text">نام</span>
            </label>
            <input
              v-model="firstName"
              type="text"
              placeholder="علی"
              class="w-full input input-bordered"
              required
            />
          </div>

          <div class="form-control">
            <label class="label">
              <span class="label-text">نام خانوادگی</span>
            </label>
            <input
              v-model="lastName"
              type="text"
              placeholder="محمدی"
              class="w-full input input-bordered"
              required
            />
          </div>
        </div>

        <!-- Phone -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">شماره موبایل</span>
          </label>
          <input
            v-model="phone"
            type="tel"
            placeholder="0916***8891"
            class="w-full input input-bordered"
            required
          />
        </div>

        <!-- Card ID -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">شماره کارت</span>
          </label>
          <input
            v-model="cardId"
            type="text"
            placeholder="12345678901234567890"
            class="w-full input input-bordered"
          />
        </div>
        <!-- Gender -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">جنسیت</span>
          </label>
          <select v-model="gender" class="w-full select select-bordered" required>
            <option value="">انتخاب کنید</option>
            <option value="male">اقا</option>
            <option value="female">خانوم</option>
          </select>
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
import { ref } from 'vue'
import z from 'zod'

import { useToast } from '@/hooks/useToast'
import type { IUser } from '@/types/user'
import { api } from '@/lib/axios'

const emit = defineEmits<{
  after: []
}>()

type IUpdateUserFormProps = {
  user: IUser
}
const props = defineProps<IUpdateUserFormProps>()

const { showToast } = useToast()

const firstName = ref(props.user?.firstName)
const lastName = ref(props.user?.lastName)
const gender = ref(props.user?.gender)
const phone = ref(props.user?.phone)
const cardId = ref(props.user?.cardId)
const resetForm = () => {
  const fields = [firstName, lastName, gender, phone, cardId]
  fields.forEach((f) => (f.value = ''))
}
const isPending = ref(false)

const updateUser = async () => {
  const result = z
    .string()
    .min(1)
    .regex(/^09\d{9}$/)
    .safeParse(phone.value)
  if (!result.success) {
    showToast('لطفا شماره موبایل را در فرمتی مانند 09161234567 و تعداد عدد درست وارد کنید', 'error')
    return null
  }

  isPending.value = true
  try {
    await api.post('/users/' + props.user._id, {
      firstName: firstName.value,
      lastName: lastName.value,
      phone: phone.value,
      gender: gender.value,
      cardId: cardId.value,
    })

    showToast('کاربر با موفقیت ویرایش شد', 'success')
    resetForm()
    emit('after')
  } catch (ex: any) {
    if (ex?.message?.includes('Request failed with status code 400')) {
      showToast('کاربری باشماره موبایل یا شماره کارت وارد شده قبلا در سیستم ثبت شده است', 'error')
    } else {
      showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
    }
  } finally {
    isPending.value = false
  }
}
</script>
