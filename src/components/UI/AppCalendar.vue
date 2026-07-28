<script setup lang="ts">
import { toPersianDate } from '@/lib/utils/persianDate'

const month = +toPersianDate(new Date(), { latinDigits: true }).slice(0, 2)
const day = +toPersianDate(new Date(), { latinDigits: true }).slice(3, 5)

function getPersianMonthName(month: number) {
  const months = [
    'فروردین',
    'اردیبهشت',
    'خرداد',
    'تیر',
    'مرداد',
    'شهریور',
    'مهر',
    'آبان',
    'آذر',
    'دی',
    'بهمن',
    'اسفند',
  ]
  return months[month - 1] ?? '-'
}
</script>

<template>
  <div class="bg-base-100 rounded-box hidden md:flex flex-col p-2">
    <span class="text-2xl mx-auto">{{ day }}</span>
    <hr class="text-primary" />
    <span class="text-xl"> {{ getPersianMonthName(month) }}</span>
  </div>
</template>
