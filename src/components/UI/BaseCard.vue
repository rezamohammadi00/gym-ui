<script setup>
import { useSlots } from 'vue'

const props = defineProps({
  label: {
    type: Number,
    // required: true,
  },
  descriptionOfLabel: {
    type: String,
    // required: true,
  },
  //Fallthrough Attributes:
  // style: {
  //   type: String,
  //   required: true,
  // },
})
const emit = defineEmits(['mouseMoved'])

const slots = useSlots()

const handleMouseMove = () => {
  console.log(props.label)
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
