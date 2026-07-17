<template>
  <div class="flex justify-center items-center min-h-screen bg-base-200">
    <div class="w-full max-w-sm lg:max-w-4xl lg:flex-row shadow-xl card bg-base-100">
      <div class="card-body justify-center">
        <div class="mb-4 space-y-1">
          <h2 class="text-2xl font-bold text-center text-primary">کی تو شه؟</h2>
          <p class="text-center text-gray-400 text-md">برای ورود فرم زیر را تکمیل کنید.</p>
        </div>

        <form @submit.prevent="login">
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

          <div class="mt-4 form-control">
            <label class="label">
              <span class="label-text">رمزعبور</span>
            </label>
            <div class="relative">
              <input
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                class="w-full input input-bordered"
                required
                placeholder="رمزعبور خود را وارد کنید."
              />
              <button
                type="button"
                class="flex absolute inset-y-0 left-0 items-center pl-3 text-gray-500"
                @click="showPassword = !showPassword"
                tabindex="-1"
              >
                <EyeOff v-if="showPassword" class="w-5 h-5" />
                <Eye v-else class="w-5 h-5" />
              </button>
            </div>
          </div>

          <div class="mt-6 form-control">
            <button class="w-full btn btn-primary" :disabled="isPending">
              <span v-if="isPending" class="loading loading-spinner loading-sm"></span>
              <span v-else>ورود</span>
            </button>

            <!-- //? OAUTH not stable to release -->
            <!-- <div class="mt-3 flex justify-center"> -->
            <!-- <ContinueByGoogle /> -->
            <!-- </div> -->

            <!-- //? OPT not stable to release -->
            <!-- <div class="mt-3 flex justify-center">
              <span
                @click="handleModalToggle('optModal')"
                class="text-xs underline underline-offset-2 text-gray-500 cursor-pointer hover:text-primary"
                >ورود با شماره موبایل</span
              >
            </div> -->
          </div>
        </form>
      </div>

      <img src="/logo.png" class="size-96 hidden lg:block" />
    </div>
    <!-- modals -->
    <SlideTransition>
      <BaseModal v-model="modalsState.optModal" v-if="modalsState.optModal">
        <div class="flex justify-center mb-8">
          <h1 class="text-lg font-bold">ورود با شماره موبایل</h1>
        </div>
        <OptModal />
      </BaseModal>
    </SlideTransition>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import z from 'zod'
import { Eye, EyeOff } from 'lucide-vue-next'

import { useUserStore } from '@/stores/user'
import { useToast } from '@/hooks/useToast'
import { storage } from '@/lib/utils/storage'
import { api } from '@/lib/axios'
import OptModal from '@/components/auth/OptModal.vue'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import BaseModal from '@/components/UI/BaseModal.vue'
// import ContinueByGoogle from '@/components/UI/continueByGoogle/ContinueByGoogle.vue'

const modalsState = ref({
  optModal: false,
})
// const handleModalToggle = (modalName: keyof typeof modalsState.value) => {
//   modalsState.value[modalName] = !modalsState.value[modalName as keyof typeof modalsState.value]
// }

const { showToast } = useToast()

const phone = ref('')
const password = ref('')

const showPassword = ref(false)

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

//SET tenantId IN localStorage
storage.setTenantId((route?.query?.id ?? '') as string)

const isPending = ref(false)
const login = async () => {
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
    const json = await api.post('/auth/login', {
      phone: phone.value.trim(),
      password: password.value.trim(),
      tenantId: storage.getTenantId()?.trim() ?? '',
    })
    userStore.login(json.data.token)
    userStore.setUser(json.data.data.user)
    router.replace('/')
  } catch {
    showToast('شماره موبایل یا رمز عبور وارد شده نادرست است.', 'error')
  }
  isPending.value = false
}
</script>
