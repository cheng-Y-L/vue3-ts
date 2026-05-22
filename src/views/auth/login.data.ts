import type { UserRole } from '@/types/router'

export interface DemoAccount {
  username: string
  password: string
  role: UserRole
  label: string
  desc: string
}

/** 演示账号，与权限路由 roles 对应 */
export const demoAccounts: DemoAccount[] = [
  {
    username: 'admin',
    password: '123456',
    role: 'admin',
    label: '管理员',
    desc: '全部菜单与页面权限',
  },
  {
    username: 'editor',
    password: '123456',
    role: 'editor',
    label: '编辑',
    desc: '数据概览、订单管理、图表分析',
  },
  {
    username: 'viewer',
    password: '123456',
    role: 'viewer',
    label: '访客',
    desc: '仅数据概览',
  },
]

export const roleOptions: { value: UserRole; label: string }[] = [
  { value: 'admin', label: '管理员' },
  { value: 'editor', label: '编辑' },
  { value: 'viewer', label: '访客' },
]
