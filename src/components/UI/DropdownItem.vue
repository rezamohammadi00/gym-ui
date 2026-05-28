<template>
  <li @click="handleClick">
    <a class="gap-3 hover:bg-primary/10" :class="textColorClass">
      <div class="p-1.5 rounded-lg" :class="bgColorClass">
        <component :is="icon" class="w-4 h-4" />
      </div>
      <span class="text-xs">{{ label }}</span>
    </a>
  </li>
</template>

<script setup lang="ts">
import type { Component } from 'vue'
import { computed } from 'vue'

const props = defineProps<{
  icon: Component
  label: string
  color?: 'primary' | 'secondary' | 'accent' | 'error' | 'success' | 'gray' | 'warning'
}>()

const emit = defineEmits<{
  click: []
}>()

const handleClick = () => {
  emit('click')
}

const textColorClass = computed(() => {
  const colorMap = {
    primary: 'text-primary',
    secondary: 'text-secondary',
    accent: 'text-accent',
    error: 'text-error',
    success: 'text-success',
    gray: 'text-gray',
    warning: 'text-warning',
  }
  return props.color ? colorMap[props.color] : ''
})

const bgColorClass = computed(() => {
  const colorMap = {
    primary: 'bg-primary/20',
    secondary: 'bg-secondary/20',
    accent: 'bg-accent/20',
    error: 'bg-error/20',
    success: 'bg-success/20',
    gray: 'bg-gray-600/20',
    warning: 'bg-warning-content/20',
  }
  return props.color ? colorMap[props.color] : ''
})
</script>
