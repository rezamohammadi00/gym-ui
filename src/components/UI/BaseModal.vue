<template>
  <dialog class="modal" :class="{ 'modal-open': modelValue }">
    <div class="w-full h-full rounded-none modal-box md:h-auto md:w-auto md:rounded-lg">
      <div class="m-0 modal-action">
        <button class="btn btn-sm btn-outline btn-error" @click="$emit('update:modelValue', false)">
          <!--<X class="text-error" />-->
          <span> بستن</span>
        </button>
      </div>
      <slot />
    </div>
    <div class="modal-backdrop" @click="$emit('update:modelValue', false)"></div>
  </dialog>
</template>

<script setup lang="ts">
defineProps(['modelValue'])
defineEmits(['update:modelValue'])
</script>
