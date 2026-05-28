<script setup lang="ts">
import type { Component } from 'vue'
import { useRoute } from 'vue-router'
import { Dumbbell, CalendarCheck, Users, Settings } from 'lucide-vue-next'

type ILink = {
  to: string
  label: string
  icon: Component
}

const LINKS: ILink[] = [
  { to: '/checkIns', label: 'باشگاه', icon: Dumbbell },
  { to: '/subscriptions', label: 'اشتراک', icon: CalendarCheck },
  { to: '/users', label: 'کاربران', icon: Users },
  { to: '/', label: 'پروفایل', icon: Settings },
]

const route = useRoute()
const isActive = (path: string) => {
  if (path === '/') return route.path === path
  return route.path.startsWith(path)
}
</script>

<template>
  <nav class="w-full dock dock-bottom bg-base-300 pb-safe" aria-label="Main navigation">
    <router-link
      v-for="link in LINKS"
      :key="link.to"
      :to="link.to"
      class="flex-1 dock-item"
      :class="{ 'dock-active text-primary': isActive(link.to) }"
      :aria-current="isActive(link.to) ? 'page' : undefined"
    >
      <component :is="link.icon" class="w-6 h-6" aria-hidden="true" />
      <span class="text-sm dock-label">{{ link.label }}</span>
    </router-link>
  </nav>
</template>
