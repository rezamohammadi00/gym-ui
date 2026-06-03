<template>
  <div class="">
    <div class="grid grid-cols-1 gap-3 mx-auto max-w-3xl">
      <div class="flex gap-2 items-center w-full input input-bordered input-sm md:input-md">
        <!-- search-->
        <input
          v-model="search"
          type="text"
          class="text-sm grow"
          placeholder="جستوجو..."
          @keyup.enter="filter"
        />
        <!-- Buttons -->
        <div class="flex gap-2 items-center">
          <X v-if="search" @click="reset" class="cursor-pointer hover:opacity-75 size-4" />
        </div>
      </div>
    </div>
  </div>
  <div class="mt-4 w-full h-px md:mt-8 bg-neutral"></div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { X } from 'lucide-vue-next'

const emit = defineEmits<{
  filter: [value: { search: string }]
}>()

const search = ref('')

const filter = () => emit('filter', { search: search.value })

const reset = () => {
  search.value = ''
  filter()
}

watch(search, () => {
  const timer = setTimeout(filter, 700)
  return () => clearTimeout(timer)
})
</script>
