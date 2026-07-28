<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { Dumbbell, MoreVertical, LucideDelete, ClipboardType } from 'lucide-vue-next'

import FilterBox from '@/components/UI/FilterBox.vue'
import DropdownItem from '@/components/UI/DropdownItem.vue'
import { useToast } from '@/hooks/useToast'
import { api } from '@/lib/axios'
import { toPersianDate } from '@/lib/utils/persianDate'
import UpdateSubscriptionDescription from '@/components/subscriptions/UpdateSubscriptionDescription.vue'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import BaseModal from '@/components/UI/BaseModal.vue'
import type { ICheckOut } from '@/types/checkOut'
import AttendanceBox from '@/components/attendance/attendanceBox.vue'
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
const totalCheckIn = ref('')
const totalCheckOut = ref('')
const checkIns = ref<ICheckOut[]>([])

const search = ref('')
const getCheckIns = async ({ search: searchTerm }: { search: string }) => {
  isError.value = false
  isPending.value = true

  if (searchTerm !== search.value) {
    resetPagination()
    search.value = searchTerm
  }
  try {
    const { data } = await api.get(`/checkIns`, {
      params: {
        ...(search.value && { search: search.value }),
        page: currentPage.value,
        limit: 5,
      },
    })
    totalCheckIn.value = data?.meta?.total
    totalCheckOut.value = data?.meta?.totalCheckouts
    checkIns.value = data.data.checkIns
    totalPages.value = data.meta.totalPages
  } catch {
    isError.value = true
  } finally {
    isPending.value = false
  }
}

const retry = () => {
  getCheckIns({ search: search.value })
}

onMounted(() => {
  getCheckIns({ search: search.value })
})

const { showToast } = useToast()

const deleteCheckIn = async (id: string) => {
  const isConfirmed = confirm('آیا از خروج کاربر ار باشگاه مطمئن هستید؟')
  if (!isConfirmed) return

  try {
    await api.delete(`/checkIns/${id}`)
    showToast('کاربر از لیست افرادی که در باشگاه حضور دارن خارج شد.', 'success')
  } catch {
    showToast('خطا در اجرا عملیات.', 'error')
  } finally {
    getCheckIns({ search: search.value })
  }
}

function goTo(page: number) {
  currentPage.value = page
  getCheckIns({ search: search.value })
}

const selectedCheckIn = ref<ICheckOut | null>(null)
const modalsState = ref({
  description: false,
})
const handleModalToggle = ({
  selected,
  modalName,
}: {
  selected: ICheckOut | null
  modalName: string
}) => {
  if (selected) {
    selectedCheckIn.value = selected
  } else {
    selectedCheckIn.value = null
  }

  if (modalName === 'description') {
    modalsState.value.description = !modalsState.value.description
  } else {
  }
}
const after = (modalName: string) => {
  handleModalToggle({ modalName: modalName, selected: selectedCheckIn.value! })
  getCheckIns({ search: search.value })
}
</script>
s any

<template>
  <div class="flex flex-col gap-4 md:min-h-[120vh]">
    <div class="flex flex-col gap-1 items-center py-4 bg-primary relative">
      <Dumbbell class="w-6 h-6" />
      <h1 class="font-bold text-md">لیست کاربرانی که در باشگاه حضور دارند</h1>
      <p class="text-xs text-gray-300">تعداد حاضرین: {{ totalCheckIn || 0 }}</p>
      <router-link to="/checkOuts" class="text-xs text-gray-300 underline underline-offset-4">
        <p class="text-xs text-gray-300">تعداد افراد خارج شده: {{ totalCheckOut || 0 }}</p>
      </router-link>
      <AttendanceBox @after="getCheckIns({ search })" />
      <div class="absolute right-2 top-6">
        <AppCalendar />
      </div>
    </div>
    <div class="px-4">
      <FilterBox @filter="getCheckIns" />
    </div>
    <div class="flex justify-center px-4">
      <button
        class="w-full btn btn-primary btn-outline md:max-w-[770px] btn-sm md:btn-md"
        @click="getCheckIns({ search })"
      >
        به روزرسانی لیست
      </button>
    </div>
    <div v-if="isPending" class="flex justify-center items-center">
      <span class="loading loading-spinner loading-md"></span>
    </div>
    <div v-else-if="isError" class="mx-auto size-80">
      <BaseErrorCard @retry="retry" />
    </div>
    <template v-else-if="!checkIns?.length">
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
              <th>ورود</th>
              <th>عملیات</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="checkIn in checkIns"
              :key="checkIn._id"
              class="text-right"
              :class="checkIn?.subscriptionId?.description ? 'bg-warning/10' : ''"
            >
              <td class="flex items-center gap-3">
                <div class="hidden md:block">
                  <div class="avatar" v-if="checkIn?.userId?.avatar">
                    <a :href="VITE_IMG_PATH + checkIn?.userId?.avatar" target="blank">
                      <div class="mask mask-squircle h-10 w-10">
                        <img
                          :src="VITE_IMG_PATH + checkIn?.userId?.avatar"
                          alt="Avatar Tailwind CSS Component"
                        />
                      </div>
                    </a>
                  </div>
                  <div class="avatar avatar-placeholder" v-else>
                    <div class="bg-neutral mask mask-squircle h-10 w-10">
                      <span class="text-xl">{{ checkIn?.userId?.firstName?.slice(0, 1) }}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div
                    :class="[
                      'text-sm',
                      {
                        'text-blue-500': checkIn?.userId.gender === 'male',
                        'text-pink-500': checkIn?.userId.gender !== 'male',
                      },
                    ]"
                  >
                    {{ checkIn?.userId.firstName }}
                  </div>
                  <div class="text-sm">{{ checkIn?.userId.lastName }}</div>
                </div>
              </td>
              <td v-if="!isShowingCard">{{ checkIn?.userId?.phone }}</td>
              <td v-else>{{ checkIn?.userId?.cardId || '-' }}</td>
              <td>
                {{ checkIn?.subscriptionId?.subscriptionPlanId?.name }}
                {{ checkIn?.subscriptionId?.isSpecial === true ? '(ویژه)' : '' }}
              </td>
              <td>{{ toPersianDate(checkIn.createdAt, { includeTime: true }).split(',')[1] }}</td>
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
                      :icon="LucideDelete"
                      label="خروج کاربر از باشگاه"
                      color="error"
                      @click="deleteCheckIn(checkIn._id)"
                    />
                    <DropdownItem
                      :icon="ClipboardType"
                      label="توضیحات اشتراک"
                      color="warning"
                      @click="handleModalToggle({ selected: checkIn, modalName: 'description' })"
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
              :disabled="currentPage === totalPages || totalPages === 0"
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
          :descriptionInit="selectedCheckIn?.subscriptionId?.description ?? ''"
          @afterCreate="after('description')"
          :id="selectedCheckIn?.subscriptionId?._id!"
        />
      </BaseModal>
    </SlideTransition>
  </div>
</template>
