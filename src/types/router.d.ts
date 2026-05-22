import 'vue-router'

export type UserRole = 'admin' | 'editor' | 'viewer'

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    public?: boolean
    /** 允许访问的角色，未设置则所有已登录用户可访问 */
    roles?: UserRole[]
  }
}
