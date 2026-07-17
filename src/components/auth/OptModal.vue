<template>
  <div class="card">
    <div class="w-96 card-body">
      <form @submit.prevent="isCodeSent ? verifyOpt : sendOpt" class="space-y-6">
        <div class="form-control">
          <label class="label">
            <span class="label-text">شماره موبایل</span>
          </label>
          <input
            v-model="phoneNumber"
            class="w-full input input-bordered"
            placeholder="0912***6789"
          />
        </div>

        <div class="form-control">
          <label class="label">
            <span class="label-text">کد ارسال شده</span>
          </label>
          <input v-model="code" class="w-full input input-bordered" placeholder="123456" />
        </div>

        <div>
          <button class="mt-4 w-full btn btn-primary btn-outline" :disabled="isPending">
            <span v-if="isPending" class="loading loading-spinner loading-sm"></span>
            {{ isPending ? 'در حال ارسال کد...' : 'ارسال کد' }}
          </button>

          <button class="mt-4 w-full btn btn-primary" :disabled="isPending">
            <span v-if="isPending" class="loading loading-spinner loading-sm"></span>
            {{ isPending ? 'ورود به سیستم...' : 'ورود به سیستم' }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { api } from '@/lib/axios'
import { useToast } from '@/hooks/useToast'

const { showToast } = useToast()

const phoneNumber = ref('')
const code = ref('')

const isCodeSent = ref(false)
const isPending = ref(false)

const sendOpt = async () => {
  try {
    isPending.value = true
    await api.post('/auth/opt', {
      mobile: phoneNumber.value,
    })
    isPending.value = false
    isCodeSent.value = true
    showToast('کد ارسال شد', 'success')
  } catch (error) {
    console.error(error)
  } finally {
    isPending.value = false
  }
}

const verifyOpt = async () => {
  try {
    isPending.value = true
    await api.post('/auth/opt/verify', {
      mobile: phoneNumber.value,
      code: code.value,
    })
  } catch (error) {
    console.error(error)
  } finally {
    isPending.value = false
  }
}
</script>
