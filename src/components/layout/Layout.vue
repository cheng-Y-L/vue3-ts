<template>
  <div class="layout" :class="{ 'is-collapsed': isCollapsed, 'is-mobile': isMobile }">
    <aside class="layout-sidebar" :style="{ width: sidebarWidth }">
      <div class="sidebar-logo">
        <img v-if="!isCollapsed" src="/vite.svg" alt="logo" class="logo-img" />
        <span v-show="!isCollapsed" class="logo-title">{{ appTitle }}</span>
      </div>

      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        :collapse-transition="false"
        router
        class="sidebar-menu"
      >
        <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
          <el-icon><component :is="item.icon" /></el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
    </aside>

    <div
      v-if="isMobile && !isCollapsed"
      class="layout-mask"
      @click="isCollapsed = true"
    />

    <div class="layout-main" :style="{ marginLeft: sidebarWidth }">
      <header class="layout-header">
        <div class="header-left">
          <el-button
            :icon="isCollapsed ? Expand : Fold"
            text
            class="collapse-btn"
            @click="toggleCollapse"
          />
          <el-breadcrumb separator="/">
            <el-breadcrumb-item
              v-for="item in breadcrumbs"
              :key="item.path"
              :to="item.path ? { path: item.path } : undefined"
            >
              {{ item.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <el-dropdown trigger="click" @command="handleUserCommand">
            <div class="user-info">
              <el-avatar :size="36" :src="userAvatar">
                {{ userName.charAt(0).toUpperCase() }}
              </el-avatar>
              <span v-show="!isMobile" class="user-name">{{ userName }}（{{ userRoleLabel }}）</span>
              <el-icon class="user-arrow"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="profile">
                  <el-icon><User /></el-icon>个人中心
                </el-dropdown-item>
                <el-dropdown-item command="settings">
                  <el-icon><Setting /></el-icon>系统设置
                </el-dropdown-item>
                <el-dropdown-item divided command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </header>

      <main class="layout-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Fold,
  Expand,
  ArrowDown,
  User,
  Setting,
  SwitchButton,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { menuList } from '@/router/menus'
import { hasPermission } from '@/utils/permission'

const SIDEBAR_WIDTH = 220
const SIDEBAR_COLLAPSED_WIDTH = 64
const MOBILE_BREAKPOINT = 768

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const appTitle = import.meta.env.VITE_APP_TITLE || '管理后台'
const userName = computed(() => userStore.userInfo?.username || '管理员')
const userAvatar = computed(() => userStore.userInfo?.avatar || '')
const userRoleLabel = computed(() => {
  const roleMap = { admin: '管理员', editor: '编辑', viewer: '访客' } as const
  return roleMap[userStore.role ?? 'viewer']
})

const isCollapsed = ref(false)
const isMobile = ref(false)

/** 根据当前用户角色过滤侧边栏菜单 */
const menuItems = computed(() =>
  menuList.filter((item) => hasPermission(userStore.role, item.roles)),
)

const activeMenu = computed(() => route.path)

const sidebarWidth = computed(() =>
  isCollapsed.value ? `${SIDEBAR_COLLAPSED_WIDTH}px` : `${SIDEBAR_WIDTH}px`,
)

const breadcrumbs = computed(() => {
  const items = route.matched
    .filter((record) => record.meta?.title)
    .map((record) => ({
      path: record.path === '/' ? '/' : record.path,
      title: record.meta.title as string,
    }))

  if (items.length === 0) {
    return [{ path: '/dashboard', title: '数据概览' }]
  }
  return items
})

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
}

function handleUserCommand(command: string) {
  switch (command) {
    case 'profile':
      if (hasPermission(userStore.role, ['admin'])) {
        router.push('/users')
      } else {
        ElMessage.warning('无权限访问用户管理')
      }
      break
    case 'settings':
      if (hasPermission(userStore.role, ['admin'])) {
        router.push('/settings')
      } else {
        ElMessage.warning('无权限访问系统设置')
      }
      break
    case 'logout':
      ElMessageBox.confirm('确定退出登录？', '提示', { type: 'warning' })
        .then(() => {
          userStore.logout()
          ElMessage.success('已退出登录')
          router.push('/login')
        })
        .catch(() => {})
      break
  }
}

function checkMobile() {
  const mobile = window.innerWidth < MOBILE_BREAKPOINT
  if (mobile && !isMobile.value) {
    isCollapsed.value = true
  }
  isMobile.value = mobile
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<style scoped>
.layout {
  --header-height: 60px;
  --sidebar-bg: #001529;
  --header-bg: #fff;
  --content-bg: #f0f2f5;
  --transition-duration: 0.3s;

  display: flex;
  min-height: 100vh;
  background: var(--content-bg);
}

.layout-sidebar {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 1001;
  height: 100vh;
  background: var(--sidebar-bg);
  transition: width var(--transition-duration) ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.sidebar-logo {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  height: var(--header-height);
  padding: 0 16px;
  overflow: hidden;
  white-space: nowrap;
}

.logo-img {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
}

.logo-title {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

.sidebar-menu {
  flex: 1;
  border-right: none;
  overflow-y: auto;
  overflow-x: hidden;
}

.sidebar-menu:not(.el-menu--collapse) {
  width: 100%;
}

.layout-mask {
  position: fixed;
  inset: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.45);
}

.layout-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  min-width: 0;
  transition: margin-left var(--transition-duration) ease;
}

.layout-header {
  position: sticky;
  top: 0;
  z-index: 999;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  padding: 0 20px;
  background: var(--header-bg);
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.collapse-btn {
  font-size: 18px;
}

.header-right {
  flex-shrink: 0;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  outline: none;
}

.user-name {
  font-size: 14px;
  color: #303133;
}

.user-arrow {
  color: #909399;
  font-size: 12px;
}

.layout-content {
  flex: 1;
  padding: 20px;
  overflow: auto;
}

.is-mobile .layout-sidebar {
  z-index: 1002;
}

.is-mobile.is-collapsed .layout-sidebar {
  width: 0 !important;
  overflow: hidden;
}

.is-mobile:not(.is-collapsed) .layout-main {
  margin-left: 0 !important;
}
</style>
