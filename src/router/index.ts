import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { hasPermission, getRouteRoles } from '@/utils/permission'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { title: '登录', public: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { title: '注册', public: true },
  },
  {
    path: '/forgot-password',
    name: 'ForgotPassword',
    component: () => import('@/views/auth/ForgotPasswordView.vue'),
    meta: { title: '忘记密码', public: true },
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/error/403.vue'),
    meta: { title: '无权限', public: true },
  },
  {
    path: '/',
    component: () => import('@/components/layout/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/dashboard.vue'),
        meta: { title: '数据概览', roles: ['admin', 'editor', 'viewer'] },
      },
      {
        path: 'users',
        name: 'Users',
        component: () => import('@/views/users/UsersView.vue'),
        meta: { title: '用户管理', roles: ['admin'] },
      },
      {
        path: 'orders',
        name: 'Orders',
        component: () => import('@/views/orders/OrdersView.vue'),
        meta: { title: '订单管理', roles: ['admin', 'editor'] },
      },
      {
        path: 'charts',
        name: 'Charts',
        component: () => import('@/views/charts/ChartsView.vue'),
        meta: { title: '图表分析', roles: ['admin', 'editor'] },
      },
      {
        path: 'settings',
        name: 'Settings',
        component: () => import('@/views/settings/SettingsView.vue'),
        meta: { title: '系统设置', roles: ['admin'] },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  const isPublic = to.meta.public === true

  const matched = to.matched.filter((record) => record.meta?.title)
  const pageTitle =
    (matched[matched.length - 1]?.meta.title as string) || import.meta.env.VITE_APP_TITLE
  document.title = pageTitle

  // 公开页面
  if (isPublic) {
    if (userStore.isLoggedIn && ['/login', '/register'].includes(to.path)) {
      next('/dashboard')
      return
    }
    next()
    return
  }

  // 未登录 → 跳转登录
  if (!userStore.isLoggedIn) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  // 角色权限校验
  const requiredRoles = getRouteRoles(to.matched)
  if (!hasPermission(userStore.role, requiredRoles)) {
    next('/403')
    return
  }

  next()
})

export default router
