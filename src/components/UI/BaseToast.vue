<script setup lang="ts">
import { computed } from 'vue'

type IBaseToastProps = {
  message: string
  type?: 'info' | 'success' | 'warning' | 'error'
  dismissible?: boolean
}

const props = withDefaults(defineProps<IBaseToastProps>(), {
  type: 'info',
  dismissible: true,
})

const typeClass = computed(() => {
  return {
    info: 'alert-info',
    success: 'alert-success',
    warning: 'alert-warning',
    error: 'alert-error',
  }[props.type]
})
</script>

<template>
  <div :class="['alert', typeClass]">
    <span>{{ message }}</span>
    <button v-if="dismissible" class="btn btn-sm btn-ghost" @click="$emit('dismiss')">✕</button>
  </div>
</template>
