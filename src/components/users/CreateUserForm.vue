<template>
  <div class="card">
    <div class="p-0 card-body">
      <form @submit.prevent="createUser" class="space-y-4">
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
            <span class="label-text">شماره کارت</span>
          </label>
          <input
            v-model="cardId"
            type="text"
            placeholder="12345678901234567890"
            class="w-full input input-bordered"
          />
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

        <!-- Password -->
        <div class="relative form-control">
          <label class="label">
            <span class="label-text">رمز عبور</span>
          </label>
          <input
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            class="w-full input input-bordered"
            required
            placeholder="رمز عبور را وارد کنید"
          />
          <button
            type="button"
            class="flex absolute inset-y-0 left-0 items-center pl-3 mt-6 text-gray-500"
            @click="showPassword = !showPassword"
            tabindex="-1"
          >
            <EyeOff v-if="showPassword" class="w-5 h-5" />
            <Eye v-else class="w-5 h-5" />
          </button>
        </div>

        <!-- Confirm Password -->
        <div class="relative form-control">
          <label class="label">
            <span class="label-text">تکرار رمز عبور</span>
          </label>
          <input
            v-model="confirmPassword"
            :type="showConfirmPassword ? 'text' : 'password'"
            class="w-full input input-bordered"
            required
            placeholder="رمز عبور را دوباره وارد کنید"
          />
          <button
            type="button"
            class="flex absolute inset-y-0 left-0 items-center pl-3 mt-6 text-gray-500"
            @click="showConfirmPassword = !showConfirmPassword"
            tabindex="-1"
          >
            <EyeOff v-if="showConfirmPassword" class="w-5 h-5" />
            <Eye v-else class="w-5 h-5" />
          </button>
        </div>

        <!-- Gender -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">جنسیت</span>
          </label>
          <select v-model="gender" class="w-full select select-bordered" required>
            <option value="">انتخاب کنید</option>
            <option value="male">اقا</option>
            <option value="female">بانو</option>
          </select>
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
import { ref } from 'vue'
import { z } from 'zod'

import { useToast } from '@/hooks/useToast'
import { Eye, EyeOff } from 'lucide-vue-next'
import { api } from '@/lib/axios'

const emit = defineEmits<{
  afterCreateUser: []
}>()

const firstName = ref('')
const lastName = ref('')
const gender = ref('')
const phone = ref('')
const cardId = ref('')
const password = ref('')
const showPassword = ref(false)

const confirmPassword = ref('')
const showConfirmPassword = ref(false)

const resetForm = () => {
  const fields = [firstName, lastName, password, confirmPassword, gender, phone, cardId]
  fields.forEach((f) => (f.value = ''))
}

const { showToast } = useToast()

const isPending = ref(false)

const createUser = async () => {
  if (password.value.trim() !== confirmPassword.value.trim()) {
    showToast('رمزعبور با تکرار ان تطابق ندارد.', 'error')
    return null
  }

  const result = z
    .string()
    .min(1)
    .regex(/^09\d{9}$/)
    .safeParse(phone.value.trim())
  if (!result.success) {
    showToast('لطفا شماره موبایل را در فرمتی مانند 09161234567 و تعداد عدد درست وارد کنید', 'error')
    return null
  }

  isPending.value = true
  try {
    await api.post('/auth/signup', {
      firstName: firstName.value.trim(),
      lastName: lastName.value.trim(),
      phone: phone.value.trim(),
      cardId: cardId.value.trim(),
      password: password.value.trim(),
      gender: gender.value.trim(),
    })

    showToast('کاربر با موفقیت ایجاد شد', 'success')
    resetForm()
    emit('afterCreateUser')
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (ex: any) {
    if (ex?.message?.includes('Request failed with status code 400')) {
      showToast('کاربری باشماره کارت وارد شده قبلا در سیستم ثبت شده است', 'error')
    } else if (ex?.message?.includes('Request failed with status code 40')) {
      showToast('کاربری باشماره موبایل وارد شده قبلا در سیستم ثبت شده است', 'error')
    } else {
      showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
    }
  } finally {
    isPending.value = false
  }
}
</script>
