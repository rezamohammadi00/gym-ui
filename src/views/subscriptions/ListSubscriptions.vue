<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  CalendarCheck,
  MoreVertical,
  LucideSquareArrowRightExit,
  LucideDelete,
  ClipboardType,
} from 'lucide-vue-next'
import axios from 'axios'
import { useRouter } from 'vue-router'

import { toPersianDate } from '@/lib/utils/persianDate'
import { useToast } from '@/hooks/useToast'
import FilterBox from '@/components/UI/FilterBox.vue'
import DropdownItem from '@/components/UI/DropdownItem.vue'
import { useUserStore } from '@/stores/user'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import BaseModal from '@/components/UI/BaseModal.vue'
import UpdateSubscriptionDescription from '@/components/subscriptions/UpdateSubscriptionDescription.vue'

const isShowingCard = ref(false)

const { showToast } = useToast()
const userStore = useUserStore()
const router = useRouter()

const currentPage = ref(1)
const totalPages = ref(1)
const resetPagination = () => {
  currentPage.value = 1
  totalPages.value = 1
}
const isError = ref(false)
const isPending = ref(false)

const totalSubscription = ref('')
const subscriptions = ref<any[]>([])
const search = ref('')
const getSubscriptions = async ({ search: searchTerm }: { search: string }) => {
  isError.value = false
  isPending.value = true

  if (searchTerm !== search.value) {
    resetPagination()
    search.value = searchTerm
  }
  try {
    const { data } = await axios.get(`${(import.meta as any).env.VITE_API_URL}/subscriptions`, {
      params: {
        ...(search.value && { search: search.value }),
        page: currentPage.value,
        limit: 5,
        // fields: 'firstName,phone',
      },
      headers: {
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })
    subscriptions.value = data.data.subscriptions
    totalPages.value = data.meta.totalPages
    totalSubscription.value = data?.meta?.total
  } catch {
    isError.value = true
  } finally {
    isPending.value = false
  }
}
onMounted(() => {
  getSubscriptions({ search: search.value })
})
const retry = () => {
  getSubscriptions({ search: search.value })
}

const deleteSubscription = async (id: string) => {
  const isConfirmed = confirm('آیا از لغو اشتراک کاربر مطمئن هستید؟')
  if (!isConfirmed) return

  try {
    const res = await fetch((import.meta as any).env.VITE_API_URL + '/subscriptions/' + id, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    })

    if (res.status !== 204) throw new Error('عملیات با شکست مواجه شد.')

    showToast('اشتراک کاربر باموفقیت لغو شد.', 'success')
  } catch (ex) {
    console.log('Error💥:', ex)
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  } finally {
    getSubscriptions({ search: search.value })
  }
}

const createCheckIn = async ({ userId }: { userId: string }) => {
  const isConfirmed = confirm('آیا مطمئنید کاریر وارده باشگاه شده است؟')
  if (!isConfirmed) return

  try {
    const res = await fetch((import.meta as any).env.VITE_API_URL + '/checkIns', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        authorization: `Bearer ${localStorage.getItem('token')}`,
      },
      body: JSON.stringify({
        userId,
      }),
    })
    const json = await res.json()

    if (json.status !== 'success') throw new Error(json.message)

    showToast('کاربر به لیست افرادی که در باشگاه حضور دارن اضافه شد.', 'success')
  } catch (ex: any) {
    if (ex?.message.includes('You have already checked in since yesterday')) {
      showToast('کاربر دارای اشتراک یک روز درمیان است و دیروز یک بار ورود کرده است', 'error')
    } else {
      showToast('کاربر امروز یک بار به باشگاه وارد شده است.', 'error')
    }
  }
}

const goTo = (page: number) => {
  currentPage.value = page
  getSubscriptions({ search: search.value })
}

const selectedSubscription = ref<any | null>(null)
const modalsState = ref({
  description: false,
})
const handleModalToggle = ({ selected, modalName }: { selected: any; modalName: string }) => {
  if (selected) {
    selectedSubscription.value = selected
  } else {
    selectedSubscription.value = null
  }

  if (modalName === 'description') {
    modalsState.value.description = !modalsState.value.description
  } else {
  }
}
const after = (modalName: string) => {
  handleModalToggle({ modalName: modalName, selected: selectedSubscription.value! })
  getSubscriptions({ search: search.value })
}
</script>

<template>
  <div class="flex flex-col gap-4 md:min-h-[120vh]">
    <div class="flex flex-col gap-1 items-center py-4 bg-primary">
      <CalendarCheck class="w-6 h-6" />
      <h1 class="font-bold text-md">لیست کاربرانی که اشتراک دارند</h1>
      <p class="text-sm text-gray-300">تعداد مشترکین: {{ totalSubscription || 0 }}</p>
    </div>
    <div class="px-4">
      <FilterBox @filter="getSubscriptions" />
    </div>
    <div class="flex justify-center px-4">
      <button
        class="w-full btn btn-primary btn-outline md:max-w-[770px] btn-sm md:btn-md"
        @click="router.push('/attendance')"
      >
        ورود و خروج با کارت
      </button>
    </div>
    <div v-if="isPending" class="flex justify-center items-center">
      <span class="loading loading-spinner loading-md"></span>
    </div>
    <div v-else-if="isError" class="mx-auto size-80">
      <BaseErrorCard @retry="retry" />
    </div>
    <template v-else-if="!subscriptions?.length">
      <div class="flex justify-between mt-16">
        <span class="mx-auto text-gray-200 underline text-bold underline-offset-2"
          >هیچ کاربری یافت نشد.</span
        >
      </div>
    </template>
    <template v-else>
      <div class="flex-1">
        <table class="table w-full table-zebra table-sm">
          <thead>
            <tr class="text-right">
              <th>نام</th>
              <th
                @click="isShowingCard = !isShowingCard"
                v-if="!isShowingCard"
                class="indicator cursor-pointer underline underline-offset-4 decoration-accent"
              >
                موبایل
              </th>
              <th
                @click="isShowingCard = !isShowingCard"
                class="indicator cursor-pointer underline underline-offset-4 decoration-accent"
                v-else
              >
                کارت
              </th>
              <th>اشتراک</th>
              <th>شروع</th>
              <th>پایان</th>
              <th>عملیات</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="subscription in subscriptions"
              :key="subscription._id"
              class="text-right"
              :class="subscription?.description ? 'bg-warning/10' : ''"
            >
              <td>
                <div>
                  <div
                    :class="[
                      'text-sm',
                      {
                        'text-blue-500': subscription.userId.gender === 'male',
                        'text-pink-500': subscription.userId.gender !== 'male',
                      },
                    ]"
                  >
                    {{ subscription.userId.firstName }}
                  </div>
                  <div class="text-sm">{{ subscription.userId.lastName }}</div>
                </div>
              </td>
              <td v-if="!isShowingCard">{{ subscription?.userId?.phone }}</td>
              <td v-else>{{ subscription?.userId?.cardId || '-' }}</td>
              <td>{{ subscription?.subscriptionPlanId?.name }}</td>
              <td>{{ toPersianDate(subscription?.createdAt) }}</td>
              <td>{{ toPersianDate(subscription?.endAt) }}</td>
              <td>
                <div class="dropdown dropdown-end dropdown-sm">
                  <label tabindex="0" class="btn btn-ghost btn-sm">
                    <MoreVertical class="w-4 h-4" />
                  </label>

                  <ul
                    tabindex="0"
                    class="z-10 p-2 w-48 shadow dropdown-content menu bg-base-300 rounded-box"
                  >
                    <DropdownItem
                      :icon="LucideSquareArrowRightExit"
                      label="ورود به باشگاه"
                      color="primary"
                      @click="
                        createCheckIn({
                          userId: subscription.userId._id,
                        })
                      "
                    />
                    <DropdownItem
                      :icon="ClipboardType"
                      label="توضیحات اشتراک"
                      color="warning"
                      @click="
                        handleModalToggle({ selected: subscription, modalName: 'description' })
                      "
                    />
                    <DropdownItem
                      v-if="userStore?.role === 'owner'"
                      :icon="LucideDelete"
                      label="لغو اشتراک کاربر"
                      color="error"
                      @click="deleteSubscription(subscription._id)"
                    />
                  </ul>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="flex justify-center mt-8">
          <div class="join">
            <button
              :disabled="currentPage === 1"
              @click="goTo(currentPage - 1)"
              :class="['join-item btn btn-sm', { 'btn-active btn-neutral': currentPage !== 1 }]"
            >
              «
            </button>

            <button class="join-item btn btn-sm">
              {{ currentPage }}
            </button>

            <button
              :class="[
                'join-item btn btn-sm',
                { 'btn-active btn-neutral': currentPage !== totalPages },
              ]"
              :disabled="currentPage === totalPages"
              @click="goTo(currentPage + 1)"
            >
              »
            </button>
          </div>
        </div>
      </div>
    </template>
    <!-- modals -->
    <SlideTransition>
      <BaseModal v-model="modalsState.description" v-if="modalsState.description">
        <div class="flex justify-center mb-8">
          <h1 class="text-lg font-bold">توضیحات اشتراک</h1>
        </div>
        <UpdateSubscriptionDescription
          :descriptionInit="selectedSubscription?.description"
          @afterCreate="after('description')"
          :id="selectedSubscription?._id"
        />
      </BaseModal>
    </SlideTransition>
  </div>
</template>
