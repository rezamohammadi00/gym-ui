<template>
  <div class="">
    <div class="grid grid-cols-1 gap-3 mx-auto max-w-3xl">
      <div class="flex gap-1 items-center w-full input input-bordered input-sm md:input-md">
        <!-- search-->
        <Search class="size-4 opacity-50" />
        <input v-model="search" type="text" class="text-sm grow" placeholder="جستوجو..." />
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
import { useDebounceFn } from '@vueuse/core'
import { Search, X } from 'lucide-vue-next'

const emit = defineEmits<{
  filter: [value: { search: string }]
}>()

const search = ref('')

const filter = useDebounceFn(() => {
  emit('filter', { search: search.value })
}, 500)

watch(search, filter)

const reset = () => {
  search.value = ''
}
</script>
