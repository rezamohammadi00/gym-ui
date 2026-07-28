<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { CalendarCheck, MoreVertical, ClipboardType, Trash2 } from 'lucide-vue-next'

import { toPersianDate } from '@/lib/utils/persianDate'
import FilterBox from '@/components/UI/FilterBox.vue'
import DropdownItem from '@/components/UI/DropdownItem.vue'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import BaseModal from '@/components/UI/BaseModal.vue'
import UpdateSubscriptionDescription from '@/components/subscriptions/UpdateSubscriptionDescription.vue'
import type { ISubscription } from '@/types/subscription'
import { api } from '@/lib/axios'
import AttendanceBox from '@/components/attendance/attendanceBox.vue'
import { useToast } from '@/hooks/useToast'
import { useUserStore } from '@/stores/user'
import AppCalendar from '@/components/UI/AppCalendar.vue'

const VITE_IMG_PATH = import.meta.env.VITE_IMG_PATH

const isShowingCard = ref(false)

const currentPage = ref(1)
const totalPages = ref(1)
const resetPagination = () => {
  currentPage.value = 1
  totalPages.value = 1
}
const isError = ref(false)
const isPending = ref(false)

const totalDeactivatedSubscription = ref('')
const deactivatedSubscriptions = ref<ISubscription[]>([])
const search = ref('')
const getDeactivatedSubscriptions = async ({ search: searchTerm }: { search: string }) => {
  isError.value = false
  isPending.value = true

  if (searchTerm !== search.value) {
    resetPagination()
    search.value = searchTerm
  }
  try {
    const { data } = await api.get(`/subscriptions`, {
      params: {
        ...(search.value && { search: search.value }),
        page: currentPage.value,
        limit: 5,
        isActive: false,
        sortBy: 'endAt', //'updatedAt'
        // fields: 'firstName,phone',
      },
    })
    deactivatedSubscriptions.value = data.data.subscriptions
    totalPages.value = data.meta.totalPages
    totalDeactivatedSubscription.value = data?.meta?.total
  } catch {
    isError.value = true
  } finally {
    isPending.value = false
  }
}
onMounted(() => {
  getDeactivatedSubscriptions({ search: search.value })
})
const retry = () => {
  getDeactivatedSubscriptions({ search: search.value })
}

const goTo = (page: number) => {
  currentPage.value = page
  getDeactivatedSubscriptions({ search: search.value })
}

const selectedSubscription = ref<ISubscription | null>(null)
const modalsState = ref({
  description: false,
})
const handleModalToggle = ({
  selected,
  modalName,
}: {
  selected: ISubscription
  modalName: string
}) => {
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
  getDeactivatedSubscriptions({ search: search.value })
}

const { showToast } = useToast()
const userStore = useUserStore()
const deleteSub = async (id: string) => {
  const isConfirmed = confirm('آیا مطمئنید میخواهید اشتراک را حذف کنید؟')
  if (!isConfirmed) return

  try {
    await api.delete(`/subscriptions/${id}?isSoft=false`)
    showToast('اشتراک  باموفقیت حذف شد', 'success')
    after('')
  } catch {
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 md:min-h-[120vh]">
    <div class="flex flex-col gap-1 items-center py-4 bg-primary relative">
      <CalendarCheck class="w-6 h-6" />
      <h1 class="font-bold text-md">لیست اشتراک های تمام شده است</h1>
      <p class="text-sm text-gray-300">
        تعداد اشتراک های تمام شده: {{ totalDeactivatedSubscription || 0 }}
      </p>
      <router-link to="/subscriptions" class="text-xs text-success underline underline-offset-4">
        <p class="text-xs text-success">دیدن لیست کاربران دارای اشتراک فعال</p>
      </router-link>
      <AttendanceBox />
      <div class="absolute right-2 top-6">
        <AppCalendar />
      </div>
    </div>
    <div class="px-4">
      <FilterBox @filter="getDeactivatedSubscriptions" />
    </div>
    <div v-if="isPending" class="flex justify-center items-center">
      <span class="loading loading-spinner loading-md"></span>
    </div>
    <div v-else-if="isError" class="mx-auto size-80">
      <BaseErrorCard @retry="retry" />
    </div>
    <template v-else-if="!deactivatedSubscriptions?.length">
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
              v-for="subscription in deactivatedSubscriptions"
              :key="subscription._id"
              class="text-right"
              :class="subscription?.description ? 'bg-warning/10' : 'bg-error/10'"
            >
              <td class="flex items-center gap-3">
                <div class="hidden md:block">
                  <div class="avatar" v-if="subscription?.userId?.avatar">
                    <a :href="VITE_IMG_PATH + subscription?.userId?.avatar" target="blank">
                      <div class="mask mask-squircle h-10 w-10">
                        <img
                          :src="VITE_IMG_PATH + subscription?.userId?.avatar"
                          alt="Avatar Tailwind CSS Component"
                        />
                      </div>
                    </a>
                  </div>
                  <div class="avatar avatar-placeholder" v-else>
                    <div class="bg-neutral mask mask-squircle h-10 w-10">
                      <span class="text-xl">{{
                        subscription?.userId?.firstName?.slice(0, 1)
                      }}</span>
                    </div>
                  </div>
                </div>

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
              <td>
                {{ subscription?.subscriptionPlanId?.name }}
                {{ subscription?.isSpecial === true ? '(ویژه)' : '' }}
              </td>
              <td>{{ toPersianDate(subscription?.createdAt) }}</td>
              <td>{{ toPersianDate(subscription?.endAt) }}</td>
              <td>
                <div class="dropdown dropdown-end dropdown-top dropdown-sm">
                  <label tabindex="0" class="btn btn-ghost btn-sm">
                    <MoreVertical class="w-4 h-4" />
                  </label>

                  <ul
                    tabindex="0"
                    class="z-10 p-2 w-48 shadow dropdown-content menu bg-base-300 rounded-box"
                  >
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
                      :icon="Trash2"
                      label="حذف اشتراک"
                      color="error"
                      @click="deleteSub(subscription?._id)"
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
          :descriptionInit="selectedSubscription?.description ?? ''"
          @afterCreate="after('description')"
          :id="selectedSubscription?._id!"
        />
      </BaseModal>
    </SlideTransition>
  </div>
</template>
