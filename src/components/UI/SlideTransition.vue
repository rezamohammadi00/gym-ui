<template>
  <!--Tip1: The Transition component wraps 1 element only. -->
  <!--Tip2: out-in = finish leaving, then enter. Prevents overlapping animations. -->
  <Transition name="slide">
    <slot></slot>
  </Transition>
</template>
<style>
/*Tip3: Always animate these: transform and opacity → GPU accelerated, butter smooth */

/*
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
*/
.slide-enter-active,
.slide-leave-active {
  transition: all 0.3s ease;
}

.slide-enter-from,
.slide-leave-to {
  transform: translateY(20px);
  opacity: 0;
}
</style>
