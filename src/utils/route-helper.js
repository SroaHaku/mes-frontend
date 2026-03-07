// src/utils/route-helper.js
import Layout from '@/layout/Layout.vue'

// 1. 自动导入 views 下的所有 vue 文件 (推荐，减少手动维护)
// 注意：这要求组件路径和后端返回的 component 字段严格对应
const viewsFiles = require.context('@/views', true, /\.vue$/)
const viewMap = {}

viewsFiles.keys().forEach(key => {
  // 将 ./dashboard/index.vue 转换为 dashboard/index
  const componentName = key.replace(/^(\.\/)|(\.vue$)/g, '')
  viewMap[componentName] = () => import(`@/views/${componentName}.vue`)
})

// 2. 手动映射白名单 (更安全，推荐生产环境)
// const viewMap = {
//   'dashboard/index': () => import('@/views/dashboard/index.vue'),
//   'user/list': () => import('@/views/user/list.vue'),
// }

function loadView(component) {
  if (!component) return Layout
  // 如果映射表里有，才加载，否则返回 Layout 或 404 组件
  return viewMap[component] || Layout
}

export function generateRoutes(menuTree, parentPath = '') {
  const accessedRoutes = []

  menuTree.forEach(menu => {
    // 基础校验
    if (!menu || menu.status !== 1 || menu.delFlag === 0) return

    // 路径处理：确保以 / 开头
    let path = menu.path
    if (!path.startsWith('/')) {
      path = parentPath ? `${parentPath}/${path}` : `/${path}`
    }

    const routeConfig = {
      path: path,
      name: menu.path || `menu_${menu.id}`, // 确保 name 唯一
      component: menu.menuType === 0 ? Layout : loadView(menu.component),
      meta: {
        title: menu.menuName,
        icon: menu.icon || 'el-icon-setting',
        perms: menu.perms,
        menuId: menu.id,
        hidden: menu.hidden || false
      }
    }

    // 递归处理子菜单
    if (menu.children && menu.children.length > 0) {
      // 如果当前是目录 (menuType=0)，子路由作为 children
      // 如果当前是菜单，通常不需要 children，视业务而定
      routeConfig.children = generateRoutes(menu.children, path)
    }

    accessedRoutes.push(routeConfig)
  })

  return accessedRoutes
}
