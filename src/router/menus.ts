import {
  Odometer,
  User,
  ShoppingCart,
  DataLine,
  Setting,
} from '@element-plus/icons-vue'
import type { Component } from 'vue'
import type { UserRole } from '@/types/router'

export interface MenuItem {
  path: string
  title: string
  icon: Component
  roles?: UserRole[]
}

/** 侧边栏菜单配置，与路由 roles 保持一致 */
export const menuList: MenuItem[] = [
  { path: '/dashboard', title: '数据概览', icon: Odometer, roles: ['admin', 'editor', 'viewer'] },
  { path: '/users', title: '用户管理', icon: User, roles: ['admin'] },
  { path: '/orders', title: '订单管理', icon: ShoppingCart, roles: ['admin', 'editor'] },
  { path: '/charts', title: '图表分析', icon: DataLine, roles: ['admin', 'editor'] },
  { path: '/settings', title: '系统设置', icon: Setting, roles: ['admin'] },
]
