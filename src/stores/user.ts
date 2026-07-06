import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

const TOKEN_KEY = 'token'
const USER_KEY = 'user'

function safeParse(json: string | null) {
  try {
    return json ? JSON.parse(json) : {}
  } catch {
    return {}
  }
}

export const useUserStore = defineStore('user', () => {
  // --- State ---
  const token = ref<string>(localStorage.getItem(TOKEN_KEY) || '')
  const user = ref<Record<string, any>>(safeParse(localStorage.getItem(USER_KEY)))

  // --- Getters ---
  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => user.value?.role || null)
  const name = computed(() => {
    const firstName = user.value?.firstName || '-'
    const lastName = user.value?.lastName || '-'
    return `${firstName} ${lastName}`
  })

  // --- Actions ---
  const login = (newToken: string) => {
    localStorage.setItem(TOKEN_KEY, newToken)
    token.value = newToken
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)

    token.value = ''
    user.value = {}
  }

  const setUser = (userData: Record<string, any>) => {
    localStorage.setItem(USER_KEY, JSON.stringify(userData))
    user.value = userData
  }

  const setAvatar = (avatarUrl: string) => {
    const updatedUser = { ...user.value, avatar: avatarUrl }
    localStorage.setItem(USER_KEY, JSON.stringify(updatedUser))
    user.value = updatedUser
  }
  // --- Public API ---
  return {
    token,
    user,
    isLoggedIn,
    role,
    name,
    login,
    logout,
    setUser,
    setAvatar,
  }
})
