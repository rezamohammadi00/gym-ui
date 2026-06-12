<script setup lang="ts">
import { RotateCcw } from 'lucide-vue-next'

const emit = defineEmits<{
  retry: [value: void]
}>()
const handleClick = () => {
  emit('retry')
}
</script>

<template>
  <div class="w-full h-full shadow-md card bg-base-200">
    <div class="flex flex-col gap-5 justify-center items-center card-body">
      <div class="flex flex-col gap-1">
        <p class="mx-auto text-white card-title">خطا در انجام عملیات</p>
        <p class="text-xs text-gray-400">لطفاً دوباره تلاش کنید یا با پشتیبانی تماس بگیرید.</p>
      </div>
      <div class="card-actions">
        <button class="gap-2 btn btn-warning btn-outline btn-sm" @click="handleClick">
          <RotateCcw class="w-4 h-4" />
          تلاش دوباره
        </button>
      </div>
    </div>
  </div>
</template>
