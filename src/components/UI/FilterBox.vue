<template>
  <div class="">
    <div class="grid grid-cols-1 gap-3 mx-auto max-w-3xl">
      <div class="flex gap-2">
        <!-- First Name -->
        <div class="flex gap-2 items-center w-full input input-bordered input-sm md:input-md">
          <User class="w-4 h-4 text-base-content/40 shrink-0" />
          <input
            v-model="firstName"
            type="text"
            class="text-sm grow"
            placeholder="نام..."
            @keyup.enter="filter"
          />
        </div>

        <!-- Last Name -->
        <div class="flex gap-2 items-center w-full input input-bordered input-sm md:input-md">
          <User class="w-4 h-4 text-base-content/40 shrink-0" />
          <input
            v-model="lastName"
            type="text"
            class="text-sm grow"
            placeholder="نام خانوادگی..."
            @keyup.enter="filter"
          />
        </div>
      </div>

      <!-- Phone -->
      <div class="flex gap-2 items-center w-full input input-bordered input-sm md:input-md">
        <Smartphone class="w-4 h-4 text-base-content/40 shrink-0" />
        <input
          v-model="phone"
          type="text"
          class="text-sm grow"
          placeholder="09xxxxxxxxx"
          @keyup.enter="filter"
        />
      </div>

      <!-- Buttons -->
      <div class="flex gap-2 items-center">
        <button
          class="flex-1 gap-2 btn btn-primary btn-sm md:btn-md"
          :disabled="!firstName && !lastName && !phone"
          @click="filter"
        >
          <Search class="w-4 h-4" />
          جستجو
        </button>
        <button class="flex-1 gap-2 btn btn-error btn-sm md:btn-md" @click="reset">
          حذف فیلتر
        </button>
      </div>
    </div>
  </div>
  <div class="mt-4 w-full h-px md:mt-8 bg-neutral"></div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { User, Smartphone, Search } from 'lucide-vue-next'

const emit = defineEmits<{
  filter: [value: { phone: string; firstName: string; lastName: string }]
}>()

const phone = ref('')
const firstName = ref('')
const lastName = ref('')

const reset = () => {
  phone.value = ''
  firstName.value = ''
  lastName.value = ''
  filter()
}

const hasFilter = computed(() => phone.value || firstName.value || lastName.value)

const filter = () =>
  emit('filter', { phone: phone.value, firstName: firstName.value, lastName: lastName.value })
</script>
