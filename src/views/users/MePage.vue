<script setup lang="ts">
import { useRouter } from 'vue-router'
import { onMounted, ref } from 'vue'
import axios from 'axios'
import {
  User,
  Phone,
  Building2,
  KeyRound,
  CalendarCheck,
  Clock,
  LogIn,
  LogOut,
  Dumbbell,
} from 'lucide-vue-next'

import { useUserStore } from '@/stores/user'
import { useToast } from '@/hooks/useToast'
import { toPersianDate } from '@/lib/utils/persianDate'
import BaseModal from '@/components/UI/BaseModal.vue'
import ChangePassModal from '@/components/auth/ChangePassModal.vue'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import InstallButton from '@/components/UI/InstallButton.vue'
import { storage } from '@/lib/utils/storage'

const router = useRouter()
const userStore = useUserStore()
const { showToast } = useToast()

const logout = () => {
  userStore.logout()
  router.replace(`/auth/login?id=${storage.getTenantId() ?? ''}`)
}

const tenant = ref<any>(null)
const getTenant = async () => {
  try {
    const res = await axios.get((import.meta as any).env.VITE_API_URL + '/tenants/me', {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    tenant.value = res.data.data.tenant
  } catch (ex: any) {
    console.error('Error💥:', ex)
    if (ex?.message === 'Request failed with status code 401') {
      logout()
    }
  }
}

const subscription = ref<any>(null)
const getSubscription = async () => {
  try {
    const res = await axios.get((import.meta as any).env.VITE_API_URL + '/subscriptions/me', {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    subscription.value = res.data.data.subscription
  } catch (ex: any) {
    console.error('Error💥:', ex)
    if (ex?.message === 'Request failed with status code 401') {
      logout()
    }
  }
}

const checkIn = ref<any>(null)
const getCheckIn = async () => {
  try {
    const res = await axios.get((import.meta as any).env.VITE_API_URL + '/checkIns/me', {
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    checkIn.value = res.data.data.checkIn
  } catch (ex: any) {
    if (ex?.message === 'Request failed with status code 401') {
      logout()
    }
  }
}

onMounted(() => {
  getSubscription()
  getCheckIn()
  getTenant()
})

const checkInMe = async () => {
  const isConfirmed = confirm('آیا مطمئنید میخواید وارد شوید؟')
  if (!isConfirmed) return

  try {
    const res = await axios.post(
      (import.meta as any).env.VITE_API_URL + '/checkIns/me',
      {},
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      },
    )
    if (res.data.status !== 'success') throw new Error(res.data.message)
    showToast('شما وارد باشگاه شدید. خوش امدید👋', 'success')
  } catch (ex: any) {
    if (ex?.message === 'Request failed with status code 409') {
      showToast('شما دارای اشتراک یک روز درمیان هستید و دیروز یک بار ورود کرده اید', 'error')
    } else if (ex?.message === 'Request failed with status code 400') {
      showToast('شما امروز یک بار وارد شده اید.', 'error')
    } else {
      showToast('شما دارای اشتراک نیستید.', 'error')
    }
  } finally {
    await getCheckIn()
  }
}

// const isCheckedIn = computed(() => {
//   return checkIn?.value?.state === 'in'
// })

const deleteCheckIn = async () => {
  const isConfirmed = confirm('آیا مطمئنید میخواید خارج شوید؟')
  if (!isConfirmed) return

  try {
    await axios.delete((import.meta as any).env.VITE_API_URL + '/checkIns/me', {
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    showToast('شما باموفقیت از باشگاه خارج شدید.', 'success')
  } catch (ex: any) {
    console.log('Error💥:', ex)
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  } finally {
    await getCheckIn()
  }
}

const modalsState = ref({
  changePass: false,
})
const handleModalToggle = ({ modalName }: { modalName: string }) => {
  if (modalName === 'changePass') {
    modalsState.value.changePass = !modalsState.value.changePass
  }
}
const after = () => {
  handleModalToggle({ modalName: 'changePass' })
  logout()
}
</script>

<template>
  <div class="min-h-screen bg-base-200">
    <!-- Container with responsive max-width and padding -->
    <div class="p-4 pb-8 mx-auto space-y-4 max-w-7xl sm:p-6 md:p-8">
      <!-- Header with gradient background -->
      <div
        class="overflow-hidden relative pt-8 pb-20 -mx-4 -mt-4 bg-linear-to-br sm:-mx-6 md:-mx-8 sm:-mt-6 md:-mt-8 from-primary to-primary-focus"
      >
        <div class="absolute inset-0 opacity-10">
          <div
            class="absolute top-0 right-0 w-64 h-64 bg-white rounded-full translate-x-32 -translate-y-32"
          ></div>
          <div
            class="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full -translate-x-24 translate-y-24"
          ></div>
        </div>
      </div>

      <!-- Desktop: Two-column layout, Mobile: Single column -->
      <div class="grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
        <!-- Left Column: Avatar and Actions (Desktop: 1 col, Mobile: full width) -->
        <div class="space-y-4 lg:col-span-1">
          <!-- Avatar Card (overlapping header) -->
          <div class="relative -mt-16 shadow-xl card bg-base-100">
            <div class="items-center pt-6 pb-4 card-body">
              <div
                class="avatar placeholder"
                :class="checkIn?.state === 'in' ? 'online' : 'offline'"
              >
                <div
                  class="flex justify-center items-center w-24 rounded-full ring ring-offset-2 sm:w-28 lg:w-32 ring-primary ring-offset-base-100 bg-base-200"
                >
                  <User class="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 text-primary" />
                </div>
              </div>
              <h2 class="mt-3 text-2xl font-bold text-center sm:text-3xl">
                {{ userStore.name }}
              </h2>
              <div
                class="badge badge-lg"
                :class="checkIn?.state === 'in' ? 'badge-success' : 'badge-error'"
              >
                وضعیت: {{ checkIn?.state === 'in' ? 'داخل باشگاه' : 'خارج باشگاه' }}
              </div>
            </div>
          </div>

          <div class="mt-4 lg:hidden">
            <InstallButton />
          </div>
          <!-- Check-in/Check-out Actions -->
          <div class="flex">
            <button
              class="flex-1 gap-2 shadow-lg btn btn-error btn-outline hover:btn-error btn-lg"
              @click="deleteCheckIn"
              v-if="checkIn?.state === 'in'"
            >
              <LogOut class="w-5 h-5" />
              خروج از باشگاه
            </button>
            <button class="flex-1 gap-2 shadow-lg btn btn-primary btn-lg" @click="checkInMe" v-else>
              <LogIn class="w-5 h-5" />
              ورود به باشگاه
            </button>
          </div>

          <!-- Logout Button (Desktop only in left column) -->
          <button
            class="hidden gap-2 w-full shadow-lg lg:flex btn btn-ghost btn-outline btn-lg"
            @click="logout"
          >
            <LogOut class="w-5 h-5" />
            خروج از حساب کاربری
          </button>

          <div class="hidden mt-8 lg:flex">
            <InstallButton />
          </div>
        </div>

        <!-- Right Column: Info Cards (Desktop: 2 cols, Mobile: full width) -->
        <div class="space-y-4 lg:col-span-2 lg:space-y-6">
          <!-- User Info Card -->
          <div class="shadow-lg card bg-base-100">
            <div class="card-body">
              <h3 class="mb-3 text-base font-semibold opacity-60 sm:text-lg">اطلاعات کاربر</h3>

              <!-- Desktop: 2 columns, Mobile: 1 column -->
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-2">
                <div
                  class="flex gap-3 items-center p-3 rounded-lg transition-all sm:p-4 bg-base-200 hover:shadow-md"
                >
                  <div
                    class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-success/10 shrink-0"
                  >
                    <Dumbbell class="w-5 h-5 sm:w-6 sm:h-6 text-success" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs opacity-60 sm:text-sm">نوع اشتراک</div>
                    <div class="text-sm font-medium truncate sm:text-base">
                      {{ subscription?.subscriptionPlanId?.name || 'بدون اشتراک' }}
                      {{ subscription?.isSpecial === true ? '(ویژه)' : '' }}
                    </div>
                  </div>
                </div>

                <div
                  class="flex gap-3 items-center p-3 rounded-lg transition-all sm:p-4 bg-base-200 hover:shadow-md"
                >
                  <div
                    class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-warning/10 shrink-0"
                  >
                    <CalendarCheck class="w-5 h-5 sm:w-6 sm:h-6 text-warning" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs opacity-60 sm:text-sm">اتمام اشتراک</div>
                    <div class="text-sm font-medium truncate sm:text-base">
                      {{ subscription?.endAt ? toPersianDate(subscription?.endAt) : '—' }}
                    </div>
                  </div>
                </div>

                <div
                  class="flex gap-3 items-center p-3 rounded-lg transition-all sm:p-4 bg-base-200 hover:shadow-md"
                >
                  <div
                    class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-info/10 shrink-0"
                  >
                    <Clock class="w-5 h-5 sm:w-6 sm:h-6 text-info" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs opacity-60 sm:text-sm">آخرین ورود</div>
                    <div class="text-sm font-medium truncate sm:text-base">
                      {{
                        checkIn?.createdAt
                          ? toPersianDate(checkIn.createdAt, { includeTime: true }).split(',')[1]
                          : '—'
                      }}
                    </div>
                  </div>
                </div>

                <div
                  class="flex gap-3 items-center p-3 rounded-lg transition-all sm:p-4 bg-base-200 hover:shadow-md"
                >
                  <div
                    class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-primary/10 shrink-0"
                  >
                    <Phone class="w-5 h-5 sm:w-6 sm:h-6 text-primary" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs opacity-60 sm:text-sm">شماره تماس</div>
                    <div class="text-sm font-medium truncate sm:text-base" dir="ltr">
                      {{ userStore?.user?.phone || '—' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="card bg-base-100">
            <div class="card-body">
              <h3 class="mb-3 text-sm font-semibold opacity-60 sm:text-base">تنظیمات حساب</h3>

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
                  <div class="text-sm font-medium underline sm:text-base underline-offset-2">
                    تغییر رمز عبور
                  </div>
                  <div class="text-xs opacity-70 sm:text-sm">
                    برای امنیت بیشتر رمز خود را به‌روزرسانی کنید
                  </div>
                </div>
              </button>
            </div>
          </div>

          <!-- Club Info Card -->
          <div class="shadow-lg card bg-base-100">
            <div class="card-body">
              <h3 class="mb-3 text-base font-semibold opacity-60 sm:text-lg">اطلاعات باشگاه</h3>

              <!-- Desktop: 2 columns, Mobile: 1 column -->
              <div class="grid grid-cols-2 gap-3 sm:grid-cols-2">
                <div
                  class="flex gap-3 items-center p-3 rounded-lg transition-all sm:p-4 bg-base-200 hover:shadow-md"
                >
                  <div
                    class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-secondary/10 shrink-0"
                  >
                    <Building2 class="w-5 h-5 sm:w-6 sm:h-6 text-secondary" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs opacity-60 sm:text-sm">نام باشگاه</div>
                    <div class="text-sm font-medium truncate sm:text-base">
                      {{ tenant?.name || '—' }}
                    </div>
                  </div>
                </div>

                <div
                  class="flex gap-3 items-center p-3 rounded-lg transition-all sm:p-4 bg-base-200 hover:shadow-md"
                >
                  <div
                    class="flex justify-center items-center w-10 h-10 rounded-full sm:w-12 sm:h-12 bg-accent/10 shrink-0"
                  >
                    <Phone class="w-5 h-5 sm:w-6 sm:h-6 text-accent" />
                  </div>
                  <div class="flex-1 min-w-0">
                    <div class="text-xs opacity-60 sm:text-sm">شماره باشگاه</div>
                    <div class="text-sm font-medium truncate sm:text-base" dir="ltr">
                      {{ tenant?.phone || '—' }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Logout Button (Mobile only at bottom) -->
      <button
        class="gap-2 w-full shadow-lg lg:hidden btn btn-ghost btn-outline btn-lg"
        @click="logout"
      >
        <LogOut class="w-5 h-5" />
        خروج از حساب کاربری
      </button>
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
</template>
