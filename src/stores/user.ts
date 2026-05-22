import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import type { UserRole } from '@/types/router'

const TOKEN_KEY = 'access_token'
const USER_KEY = 'user_info'

export interface UserInfo {
  id: number
  username: string
  role: UserRole
  avatar?: string
}

/** 模拟 admin 用户，登录时默认使用 */
export const MOCK_ADMIN: UserInfo = {
  id: 1,
  username: 'admin',
  role: 'admin',
  avatar: '',
}

function loadUserInfo(): UserInfo | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  const parsed = JSON.parse(raw) as Partial<UserInfo>
  return {
    id: parsed.id ?? 1,
    username: parsed.username ?? 'admin',
    role: parsed.role ?? 'admin',
    avatar: parsed.avatar,
  }
}

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem(TOKEN_KEY) || '')
  const userInfo = ref<UserInfo | null>(loadUserInfo())

  const isLoggedIn = computed(() => !!token.value)
  const role = computed(() => userInfo.value?.role)

  function setAuth(newToken: string, user: UserInfo) {
    token.value = newToken
    userInfo.value = user
    localStorage.setItem(TOKEN_KEY, newToken)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
  }

  /** 模拟登录，默认 admin 角色 */
  function login(username: string, _password: string, userRole: UserRole = 'admin') {
    setAuth(`mock-token-${Date.now()}`, {
      id: 1,
      username,
      role: userRole,
      avatar: '',
    })
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
  }

  return { token, userInfo, role, isLoggedIn, login, logout, setAuth }
})
