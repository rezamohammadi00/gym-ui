<template>
  <div class="card">
    <div class="p-0 card-body">
      <form @submit.prevent="updatePass" class="space-y-4">
        <!-- First & Last Name -->
        <div class="grid grid-cols-2 gap-2">
          <div class="form-control" v-if="firstName">
            <label class="label">
              <span class="label-text">نام</span>
            </label>
            <input v-model="firstName" type="text" class="w-full input input-bordered" disabled />
          </div>

          <div class="form-control" v-if="lastName">
            <label class="label">
              <span class="label-text">نام خانوادگی</span>
            </label>
            <input v-model="lastName" type="text" class="w-full input input-bordered" disabled />
          </div>
        </div>

        <!-- Password -->
        <div class="form-control md:min-w-md">
          <label class="label">
            <span class="label-text">رمز عبور</span>
          </label>
          <input
            v-model="password"
            type="password"
            class="w-full input input-bordered"
            required
            placeholder="رمز عبور جدید را وارد کنید"
          />
        </div>

        <!-- Confirm Password -->
        <div class="form-control">
          <label class="label">
            <span class="label-text">تکرار رمز عبور</span>
          </label>
          <input
            v-model="confirmPassword"
            type="password"
            class="w-full input input-bordered"
            required
            placeholder="رمز عبور جدید را دوباره وارد کنید"
          />
        </div>

        <!-- Submit -->
        <button class="mt-4 w-full btn btn-primary" :disabled="isPending">
          <span v-if="isPending" class="loading loading-spinner loading-sm"></span>
          {{ isPending ? 'در حال اعمال...' : 'اعمال تغییر' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

import { useToast } from '@/hooks/useToast'
import type { IUser } from '@/types/user'

const props = defineProps<{ user: IUser }>()
const emit = defineEmits<{ after: [] }>()

const firstName = ref(props.user?.firstName)
const lastName = ref(props.user?.lastName)
const password = ref('')
const confirmPassword = ref('')

const resetForm = () => {
  const fields = [firstName, lastName, password, confirmPassword]
  fields.forEach((f) => (f.value = ''))
}

const { showToast } = useToast()
const isPending = ref(false)

const updatePass = async () => {
  if (password.value !== confirmPassword.value) {
    showToast('رمزعبور با تکرار ان تطابق ندارد.', 'error')
    return null
  }
  isPending.value = true
  try {
    const res = await fetch(
      (import.meta as any).env.VITE_API_URL +
        `/auth/changePass/${props.user._id ? props.user._id : 'me'}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          password: password.value,
        }),
      },
    )

    if (!res.ok) throw new Error('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.')

    showToast('رمزعبور باموفقیت تغییر کرد.', 'success')

    resetForm()
    emit('after')
  } catch {
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  } finally {
    isPending.value = false
  }
}
</script>
