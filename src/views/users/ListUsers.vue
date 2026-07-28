<script setup lang="ts">
import { onMounted, ref } from 'vue'
import {
  Users,
  MoreVertical,
  CalendarCheck,
  LucideDelete,
  Edit,
  LockIcon,
  Bot,
} from 'lucide-vue-next'

import { useToast } from '@/hooks/useToast'
import BaseModal from '@/components/UI/BaseModal.vue'
import BaseErrorCard from '@/components/UI/BaseErrorCard.vue'
import CreateUserForm from '@/components/users/CreateUserForm.vue'
import CreateSubscriptionForm from '@/components/subscriptions/CreateSubscriptionForm.vue'
import UpdateUserForm from '@/components/users/UpdateUserForm.vue'
import ChangePassModal from '@/components/auth/ChangePassModal.vue'
import type { IUser } from '@/types/user'
import DropdownItem from '@/components/UI/DropdownItem.vue'
import SlideTransition from '@/components/UI/SlideTransition.vue'
import FilterBox from '@/components/UI/FilterBox.vue'
import { useUserStore } from '@/stores/user'
import { api } from '@/lib/axios'
import AttendanceBox from '@/components/attendance/attendanceBox.vue'
import AppCalendar from '@/components/UI/AppCalendar.vue'

const VITE_IMG_PATH = import.meta.env.VITE_IMG_PATH

const userStore = useUserStore()
const { showToast } = useToast()

const users = ref<IUser[]>([])
const isError = ref(false)
const isPending = ref(false)

const currentPage = ref(1)
const totalPages = ref(1)

const resetPagination = () => {
  currentPage.value = 1
  totalPages.value = 1
}

const totalUser = ref('')

const search = ref('')
const getUsers = async ({ search: searchTerm }: { search: string }) => {
  isError.value = false
  isPending.value = true

  if (searchTerm !== search.value) {
    resetPagination()
    search.value = searchTerm
  }

  try {
    const { data } = await api.get('/users', {
      params: {
        ...(search.value && { search: search.value }),
        page: currentPage.value,
        limit: 5,
      },
    })
    users.value = data.data.users
    totalPages.value = data.meta.totalPages
    totalUser.value = data?.meta?.total
  } catch {
    isError.value = true
  } finally {
    isPending.value = false
  }
}

const deleteUser = async (id: string) => {
  try {
    await api.delete('/users/' + id)

    showToast('کاربر باموفقیت حذف شد.', 'success')
  } catch (ex) {
    console.log('Error💥:', ex)
    showToast('عملیات باشکست مواجه شد.لطفا دوباره تلاش کنید.', 'error')
  }
}

onMounted(() => {
  getUsers({ search: search.value })
})

const user = ref<IUser | null>(null)
const modalsState = ref({
  edit: false,
  create: false,
  subscription: false,
  delete: false,
  changePass: false,
})
const handleModalToggle = ({ selected, modalName }: { selected: IUser; modalName: string }) => {
  if (selected) {
    user.value = selected
  } else {
    user.value = null
  }

  if (modalName === 'edit') {
    modalsState.value.edit = !modalsState.value.edit
  } else if (modalName === 'create') {
    modalsState.value.create = !modalsState.value.create
  } else if (modalName === 'delete') {
    modalsState.value.delete = !modalsState.value.delete
  } else if (modalName === 'changePass') {
    modalsState.value.changePass = !modalsState.value.changePass
  } else {
    modalsState.value.subscription = !modalsState.value.subscription
  }
}
const after = (modalName: string) => {
  handleModalToggle({ modalName: modalName, selected: user.value! as IUser })
  getUsers({ search: search.value })
}

const handleDelete = async () => {
  const isConfirmed = confirm('آیا از حذف این کاربر مطمئن هستید؟')

  if (!isConfirmed) return

  if (!user.value?._id) return
  await deleteUser(user.value?._id)
  after('delete')
}

const retry = () => {
  getUsers({ search: search.value })
}

function goTo(page: number) {
  currentPage.value = page
  getUsers({ search: search.value })
}

const handleAssignRole = async ({ user }: { user: IUser }) => {
  const isConfirmed = confirm('آیا از انتخاب این کاربر بعنوان دستیار مطمئن هستید؟')

  if (!isConfirmed) return

  try {
    await api.post('/users/assistant', { userId: user._id! })
    showToast('کاربر باموفقیت بعنوان دستیار انتخاب شد.', 'success')
  } catch (ex) {
    console.log('Error💥:', ex)
    showToast('درحال حاضر شما دارای یک دستیار دارید.', 'error')
  }
}
</script>

<template>
  <div class="flex flex-col gap-4 md:min-h-[120vh] md:gap-8">
    <div class="flex flex-col gap-1 items-center py-4 bg-primary relative">
      <Users class="w-6 h-6" />
      <h1 class="font-bold text-md">لیست کل کاربران</h1>
      <p class="text-sm text-gray-300">تعداد کاربران: {{ totalUser || 0 }}</p>
      <AttendanceBox />
      <div class="absolute right-2 top-3">
        <AppCalendar />
      </div>
    </div>
    <div class="px-4">
      <FilterBox @filter="getUsers" />
    </div>
    <div class="flex justify-center px-4" v-if="userStore?.role === 'owner'">
      <button
        class="w-full btn btn-primary btn-outline md:max-w-[770px] btn-sm md:btn-md"
        @click="handleModalToggle({ selected: {} as IUser, modalName: 'create' })"
      >
        اضافه کردن کاربر جدید
      </button>
    </div>

    <div v-if="isPending" class="flex justify-center items-center">
      <span class="loading loading-spinner loading-md"></span>
    </div>
    <div v-else-if="isError" class="mx-auto size-80">
      <BaseErrorCard @retry="retry" />
    </div>
    <template v-else-if="!users?.length">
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
              <th>نام و نام‌خانوادگی</th>
              <th>موبایل</th>
              <th>شماره کارت</th>
              <th v-if="userStore?.role === 'owner'">عملیات</th>
            </tr>
          </thead>

          <tbody>
            <tr
              v-for="(user, index) in users"
              :key="user._id"
              class="text-right transition-colors hover:bg-base-200/50"
            >
              <td class="flex items-center gap-3">
                <div class="hidden md:block">
                  <div class="avatar" v-if="user?.avatar">
                    <a :href="VITE_IMG_PATH + user?.avatar" target="blank">
                      <div class="mask mask-squircle h-10 w-10">
                        <img
                          :src="VITE_IMG_PATH + user?.avatar"
                          alt="Avatar Tailwind CSS Component"
                        />
                      </div>
                    </a>
                  </div>
                  <div class="avatar avatar-placeholder" v-else>
                    <div class="bg-neutral mask mask-squircle h-10 w-10">
                      <span class="text-xl">{{ user?.firstName?.slice(0, 1) }}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <div
                    :class="[
                      'text-sm',
                      {
                        'text-blue-500': user.gender === 'male',
                        'text-pink-500': user.gender !== 'male',
                      },
                    ]"
                  >
                    {{ user.firstName }}
                  </div>
                  <div class="text-sm">{{ user.lastName }}</div>
                </div>
              </td>
              <td class="text-sm">{{ user.phone }}</td>
              <td class="text-sm">{{ user?.cardId ? user.cardId : '-' }}</td>
              <td v-if="userStore?.role === 'owner'">
                <div
                  :class="[
                    'dropdown dropdown-end md:dropdown-top dropdown-sm',
                    { 'dropdown-top': index === 4 || index === 3 || index === 2 },
                  ]"
                >
                  <label tabindex="0" class="transition-all btn btn-ghost btn-sm hover:bg-base-300">
                    <MoreVertical class="w-4 h-4" />
                  </label>

                  <ul
                    tabindex="0"
                    class="z-10 p-2 w-52 shadow-lg dropdown-content menu bg-base-300 rounded-box"
                  >
                    <DropdownItem
                      :icon="CalendarCheck"
                      label="گرفتن اشتراک برای کاربر"
                      color="primary"
                      @click="handleModalToggle({ selected: user, modalName: 'subscription' })"
                    />
                    <DropdownItem
                      :icon="Edit"
                      label="ویرایش اطلاعات کاربر"
                      color="success"
                      @click="handleModalToggle({ selected: user, modalName: 'edit' })"
                    />

                    <DropdownItem
                      :icon="LockIcon"
                      label="تغییر رمزعبور کاربر"
                      color="gray"
                      @click="handleModalToggle({ selected: user, modalName: 'changePass' })"
                    />

                    <DropdownItem
                      :icon="Bot"
                      label="انتخاب بعنوان دستیار"
                      color="warning"
                      @click="handleAssignRole({ user })"
                    />
                    <DropdownItem
                      :icon="LucideDelete"
                      label="حذف کاربر"
                      color="error"
                      @click="
                        () => {
                          handleModalToggle({ selected: user, modalName: 'delete' })
                          handleDelete()
                        }
                      "
                    />
                  </ul>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="flex justify-center mt-6 md:mt-8">
          <div class="join">
            <button
              :disabled="currentPage === 1"
              @click="goTo(currentPage - 1)"
              :class="['join-item btn btn-sm', { 'btn-active btn-neutral': currentPage !== 1 }]"
            >
              «
            </button>

            <!-- <button
              v-for="page in totalPages"
              :key="page"
              class="join-item btn btn-sm"
              :class="{ 'btn-active btn-neutral': currentPage === page }"
              @click="goTo(page)"
            >
              {{ page }}
            </button> -->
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
      <BaseModal v-model="modalsState.create" v-if="modalsState.create">
        <div class="flex justify-center mb-8">
          <h1 class="text-lg font-bold">فرم ایجاد کاربر جدید</h1>
        </div>
        <CreateUserForm @afterCreateUser="after('create')" />
      </BaseModal>
    </SlideTransition>

    <SlideTransition>
      <BaseModal v-model="modalsState.edit" v-if="modalsState.edit">
        <div class="flex justify-center mb-8">
          <h1 class="text-lg font-bold">فرم ویرایش کاربر</h1>
        </div>
        <UpdateUserForm @after="after('edit')" :user="user!" />
      </BaseModal>
    </SlideTransition>

    <SlideTransition>
      <BaseModal v-model="modalsState.subscription" v-if="modalsState.subscription">
        <div class="flex justify-center mb-8">
          <h1 class="text-lg font-bold">فرم ایجاد اشتراک برای کاربر</h1>
        </div>
        <CreateSubscriptionForm @afterCreate="after('subscription')" :userId="user?._id!" />
      </BaseModal>
    </SlideTransition>

    <SlideTransition>
      <BaseModal v-model="modalsState.changePass" v-if="modalsState.changePass">
        <div class="flex justify-center mb-8">
          <h1 class="text-lg font-bold">فرم تغییر رمزعبور کاربر</h1>
        </div>
        <ChangePassModal @after="after('changePass')" :user="user!" />
      </BaseModal>
    </SlideTransition>
  </div>
</template>
