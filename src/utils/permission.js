import store from '@/store'

export function hasPermission(permission) {
  if (!permission) {
    return true
  }

  const menus = store.getters.menus || []
  const permissions = getPermissionsFromMenus(menus)

  return permissions.includes(permission)
}

export function getPermissionsFromMenus(menus) {
  const permissions = []

  function collectPerms(items) {
    items.forEach(item => {
      if (item.perms) {
        permissions.push(item.perms)
      }
      if (item.children && item.children.length > 0) {
        collectPerms(item.children)
      }
    })
  }

  collectPerms(menus)
  return permissions
}

export function hasAnyPermission(permissions) {
  if (!permissions || permissions.length === 0) {
    return true
  }

  const menus = store.getters.menus || []
  const userPermissions = getPermissionsFromMenus(menus)

  return permissions.some(perm => userPermissions.includes(perm))
}

export function hasAllPermissions(permissions) {
  if (!permissions || permissions.length === 0) {
    return true
  }

  const menus = store.getters.menus || []
  const userPermissions = getPermissionsFromMenus(menus)

  return permissions.every(perm => userPermissions.includes(perm))
}