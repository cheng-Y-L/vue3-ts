import type { Component } from 'vue'
import { User, ShoppingCart, Money, Bell } from '@element-plus/icons-vue'

/** 统计卡片 */
export interface StatCardItem {
  key: string
  title: string
  value: number
  unit?: string
  prefix?: string
  trend: number
  icon: Component
  color: string
}

/** 近7天订单趋势 */
export interface OrderTrendItem {
  date: string
  count: number
}

/** 用户角色分布 */
export interface RoleDistributionItem {
  role: string
  count: number
}

export const statCards: StatCardItem[] = [
  {
    key: 'totalUsers',
    title: '总用户数',
    value: 12846,
    trend: 12.5,
    icon: User,
    color: '#409eff',
  },
  {
    key: 'todayOrders',
    title: '今日订单',
    value: 328,
    trend: 8.2,
    icon: ShoppingCart,
    color: '#67c23a',
  },
  {
    key: 'monthlyRevenue',
    title: '本月收入',
    value: 864200,
    prefix: '¥',
    trend: 15.3,
    icon: Money,
    color: '#e6a23c',
  },
  {
    key: 'pendingCount',
    title: '待处理数',
    value: 56,
    trend: -4.6,
    icon: Bell,
    color: '#f56c6c',
  },
]

export const orderTrend: OrderTrendItem[] = [
  { date: '05-16', count: 245 },
  { date: '05-17', count: 312 },
  { date: '05-18', count: 278 },
  { date: '05-19', count: 356 },
  { date: '05-20', count: 298 },
  { date: '05-21', count: 401 },
  { date: '05-22', count: 328 },
]

export const roleDistribution: RoleDistributionItem[] = [
  { role: '管理员', count: 12 },
  { role: '运营', count: 86 },
  { role: '普通用户', count: 11520 },
  { role: '访客', count: 1228 },
]

/** 格式化统计数值 */
export function formatStatValue(item: StatCardItem): string {
  if (item.prefix === '¥') {
    return `¥${item.value.toLocaleString()}`
  }
  return item.value.toLocaleString()
}
