<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { User, Bot, KeyRound, LogOut, BarChart, Trash2 } from 'lucide-vue-next'

import { useUserStore } from '@/stores/user'
import BaseModal from '@/components/UI/BaseModal.vue'
import ChangePassModal from '@/components/auth/ChangePassModal.vue'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import StatsModal from '@/components/profile/StatsModal.vue'
import { useToast } from '@/hooks/useToast'
import axios from 'axios'
import InstallButton from '@/components/UI/InstallButton.vue'

const router = useRouter()
const userStore = useUserStore()

const logout = () => {
  const tenantId = userStore.user.tenantId
  userStore.logout()
  router.replace(`/auth/login?id=${tenantId}`)
}

const modalsState = ref({
  changePass: false,
  stats: false,
})
const handleModalToggle = ({ modalName }: { modalName?: string }) => {
  if (modalName === 'changePass') {
    modalsState.value.changePass = !modalsState.value.changePass
  } else if (modalName === 'stats') {
    modalsState.value.stats = !modalsState.value.stats
  } else {
    modalsState.value.stats = !modalsState.value.stats
    modalsState.value.changePass = !modalsState.value.changePass
  }
}

const after = () => {
  handleModalToggle({})
  logout()
}

const { showToast } = useToast()
const handleDeleteAssistant = async () => {
  const isConfirmed = confirm('آیا از گرفتن نقش دستیار از این کاربر مطمئن هستید؟')

  if (!isConfirmed) return

  try {
    const res = await axios.delete((import.meta as any).env.VITE_API_URL + '/users/assistant', {
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    assistant.value = null
    showToast(' باموفقیت نقش دستیار از کاربر گرفته شد.', 'success')
  } catch (ex) {
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error', 4000)
  }
}

const assistant = ref<any>(null)
const getAssistant = async () => {
  try {
    const res = await axios.get((import.meta as any).env.VITE_API_URL + '/users/assistant', {
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })

    assistant.value = res?.data?.data?.user
  } catch (ex) {
    console.log('Error💥:', ex)
  }
}

onMounted(() => {
  getAssistant()
})
</script>

<template>
  <div class="p-4 min-h-[115vh] bg-base-200 md:min-h-[150vh]">
    <div class="items-center pt-6 pb-4 sm:pt-8 sm:pb-6 card-body">
      <div class="avatar">
        <div
          class="flex justify-center items-center w-16 rounded-full ring ring-offset-2 md:w-24 sm:w-28 lg:w-32 ring-primary ring-offset-base-100 bg-base-200"
        >
          <User class="w-10 h-10 lg:w-16 lg:h-16 text-primary" />
        </div>
      </div>
      <h2 class="mt-3 text-2xl font-bold text-center sm:text-3xl">
        {{ userStore?.name }}
      </h2>
      <div class="badge badge-lg badge-primary badge-outline">
        {{ userStore?.role === 'owner' ? 'مدیر باشگاه' : 'دستیار باشگاه' }}
      </div>
    </div>

    <!-- Phone Info Card -->
    <div class="mx-auto w-full md:space-y-2 md:w-2xl">
      <!-- <div class="card bg-base-100">
        <div class="card-body">
          <h3 class="mb-3 text-sm font-semibold opacity-60 sm:text-base">اطلاعات تماس</h3>
          <div class="flex gap-3 items-center p-3 rounded-lg sm:p-4 bg-base-200">
            <div
              class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-primary/10 shrink-0"
            >
              <Phone class="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-xs opacity-60 sm:text-sm">شماره تماس</div>
              <div class="text-sm font-medium truncate sm:text-base" dir="ltr">
                {{ userStore?.user?.phone }}
              </div>
            </div>
          </div>
        </div>
      </div> -->

      <!-- Account Settings Card -->
      <div class="card bg-base-100" v-if="userStore?.role === 'owner'">
        <div class="card-body">
          <h3 class="mb-3 text-sm font-semibold opacity-60 sm:text-base">آمار و ارقام</h3>

          <button
            class="flex gap-3 items-center p-3 w-full text-right rounded-lg transition-all sm:gap-4 sm:p-4 bg-base-200 hover:bg-base-300"
            @click="handleModalToggle({ modalName: 'stats' })"
          >
            <div
              class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-secondary/10 shrink-0"
            >
              <BarChart class="w-5 h-5 text-secondary sm:w-6 sm:h-6" />
            </div>
            <div class="flex-1 min-w-0 cursor-pointer">
              <div class="text-sm font-medium underline underline-offset-2 sm:text-base">
                دیدن آمار و ارقام باشگاه
              </div>
              <div class="text-xs opacity-70 sm:text-sm">
                برای دیدن آمار و ارقام باشگاه کلیک کنید
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- assistant -->
      <div class="card bg-base-100" v-if="assistant">
        <div class="card-body">
          <h3 class="mb-3 text-sm font-semibold opacity-60 sm:text-base">مدیریت دستیار</h3>
          <button
            class="flex gap-3 items-center p-3 w-full text-right rounded-lg transition-all sm:gap-4 sm:p-4 bg-base-200"
          >
            <div
              class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-accent/10 shrink-0"
            >
              <Bot class="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
            </div>
            <div class="relative flex-1 min-w-0">
              <div class="text-sm font-medium sm:text-base">
                {{ assistant?.firstName }} {{ assistant?.lastName }}
              </div>
              <div class="text-xs opacity-70 sm:text-sm">
                {{ assistant?.phone }}
              </div>
              <Trash2
                class="absolute left-0 bottom-2 w-5 h-5 cursor-pointer sm:w-6 sm:h-6 text-error"
                @click="handleDeleteAssistant()"
              />
            </div>
          </button>
        </div>
      </div>

      <!-- Account Settings Card -->
      <div class="card bg-base-100">
        <div class="card-body">
          <h3 class="mb-3 text-sm font-semibold opacity-60 sm:text-base">رمز عبور</h3>
          <button
            class="flex gap-3 items-center p-3 w-full text-right rounded-lg transition-all sm:gap-4 sm:p-4 bg-base-200 hover:bg-base-300"
            @click="handleModalToggle({ modalName: 'changePass' })"
          >
            <div
              class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-warning/10 shrink-0"
            >
              <KeyRound class="w-5 h-5 sm:w-6 sm:h-6 text-warning" />
            </div>
            <div class="flex-1 min-w-0 cursor-pointer">
              <div class="text-sm font-medium underline underline-offset-2 sm:text-base">
                تغییر رمز عبور
              </div>
              <div class="text-xs opacity-70 sm:text-sm">
                برای امنیت بیشتر رمز خود را به‌روزرسانی کنید
              </div>
            </div>
          </button>
        </div>
      </div>

      <!-- Logout Button -->
      <button
        class="gap-2 mt-4 w-full btn-sm btn btn-error btn-outline md:btn-lg hover:btn-error"
        @click="logout"
      >
        <LogOut class="w-5 h-5" />
        خروج از حساب کاربری
      </button>
      <div class="mt-4">
        <InstallButton class="btn-sm md:btn-lg" />
      </div>
    </div>
  </div>
  <SlideTransition>
    <BaseModal v-model="modalsState.changePass" v-if="modalsState.changePass">
      <div class="flex justify-center mb-8">
        <h1 class="text-lg font-bold">فرم تغییر رمز عبور</h1>
      </div>
      <ChangePassModal @after="after" :user="{} as any" />
    </BaseModal>
  </SlideTransition>

  <SlideTransition>
    <BaseModal v-model="modalsState.stats" v-if="modalsState.stats">
      <div class="flex justify-center mb-8">
        <h1 class="text-lg font-bold">آمار و ارقام باشگاه</h1>
      </div>
      <StatsModal @after="after" />
    </BaseModal>
  </SlideTransition>
</template>
