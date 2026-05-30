<script setup lang="ts">
import { useSlots } from 'vue'

const emit = defineEmits(['mouseMoved'])

const slots = useSlots()

const handleMouseMove = () => {
  emit('mouseMoved')
}
</script>

<template>
  <article @mousemove="handleMouseMove" class="p-4 bg-gray-900 rounded-sm">
    <h3 v-if="slots.header" class="text-lg text-gray-200">
      <slot name="header"></slot>
    </h3>
    <p v-if="slots.default" class="text-sm text-gray-500">
      <slot></slot>
    </p>
    <div v-if="slots.footer">
      <slot name="footer"></slot>
    </div>
  </article>
</template>
