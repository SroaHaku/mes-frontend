import { hasPermission, hasAnyPermission, hasAllPermissions } from '@/utils/permission'

export default {
  install(Vue) {
    Vue.directive('auth', {
      inserted(el, binding) {
        const { value, arg } = binding

        if (!value) {
          el.parentNode && el.parentNode.removeChild(el)
          return
        }

        let hasAuth = false

        if (arg === 'any') {
          hasAuth = hasAnyPermission(value)
        } else if (arg === 'all') {
          hasAuth = hasAllPermissions(value)
        } else {
          hasAuth = hasPermission(value)
        }

        if (!hasAuth) {
          el.parentNode && el.parentNode.removeChild(el)
        }
      }
    })
  }
}