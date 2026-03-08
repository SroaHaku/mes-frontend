// src/utils/routerHelper.js
import Layout from '@/layout/AppLayout.vue' // 注意：修改为你实际的 Layout 路径

// 1. 组件映射方法
export function loadView(component) {
  if (!component) return Layout
  // Vue 2 Webpack 写法
  return () => import(`@/views/${component}.vue`)
}

// 2. 列表转树形
export function listToTree(list, parentId = 0) {
  const tree = []
  list.forEach(item => {
    if (item.parentId == parentId) {
      const node = {
        ...item,
        children: listToTree(list, item.id)
      }
      if (node.children && node.children.length === 0) {
        delete node.children
      }
      tree.push(node)
    }
  })
  return tree
}

// 3. 生成路由配置
export function generateRoutes(menuTree) {
  return menuTree.map(item => {
    const route = {
      path: item.path,
      name: item.menuName, // 确保 name 唯一
      meta: {
        title: item.menuName,
        perms: item.perms
      }
    }

    // 处理组件
    if (item.component) {
      route.component = loadView(item.component)
    } else {
      // 目录节点
      route.component = Layout
    }

    // 处理子路由
    if (item.children && item.children.length > 0) {
      route.children = generateRoutes(item.children)
    }

    return route
  })
}
