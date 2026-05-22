import type { UserRole } from '@/types/router'

/**
 * 检查用户角色是否拥有路由/菜单所需权限
 * @param userRole 当前用户角色
 * @param requiredRoles 路由 meta.roles，为空表示不限制
 */
export function hasPermission(userRole: UserRole | undefined, requiredRoles?: UserRole[]): boolean {
  if (!requiredRoles || requiredRoles.length === 0) {
    return true
  }
  if (!userRole) {
    return false
  }
  return requiredRoles.includes(userRole)
}

/**
 * 从路由 matched 记录中获取最深层的路由 roles 要求
 */
export function getRouteRoles(matched: { meta: { roles?: UserRole[] } }[]): UserRole[] | undefined {
  const record = [...matched].reverse().find((r) => r.meta.roles?.length)
  return record?.meta.roles
}
