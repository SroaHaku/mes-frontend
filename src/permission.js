import router from './router'
import store from './store'
import { getUserMenuTree } from '@/api/menu'
import { ElMessage } from 'element-ui'

const whiteList = ['/login', '/404']

router.beforeEach(async (to, from, next) => {
  const hasToken = localStorage.getItem('token')
  
  if (hasToken) {
    if (to.path === '/login') {
      next({ path: '/home' })
    } else {
      const hasMenus = store.getters['menu/menuList'] && store.getters['menu/menuList'].length > 0
      if (hasMenus) {
        next()
      } else {
        try {
          // 1. 从后端获取菜单树
          const res = await getUserMenuTree()
          const menuList = res.data || []
          
          // 2. 构建树形结构（适配你后端返回的扁平数组）
          const menuTree = buildMenuTree(menuList)
          
          // 3. 存入 Vuex，供侧边栏渲染
          store.commit('menu/SET_MENU_LIST', menuTree)
          
          // 4. 转换为路由规则，动态添加
          const routes = convertMenuToRoutes(menuTree).filter(route => {
            return route.path !== 'home' // 跳过静态首页，避免重复
          })
          
          routes.forEach(route => {
            try {
              router.addRoute('Layout', route)
            } catch (e) {
              console.warn('路由已存在:', route.path)
            }
          })
          
          // 5. 确保路由添加完成后跳转
          next({ ...to, replace: true })
        } catch (error) {
          console.error('菜单加载失败:', error)
          localStorage.removeItem('token')
          ElMessage.error('菜单加载失败，请重新登录')
          next(`/login?redirect=${to.path || '/home'}`)
        }
      }
    }
  } else {
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next(`/login?redirect=${to.path || '/home'}`)
    }
  }
})

// 构建菜单树形结构（适配你后端返回的 children: null）
function buildMenuTree(menuList) {
  const menuMap = new Map()
  const rootMenus = []
  
  menuList.forEach(menu => {
    menu.children = menu.children || []
    menuMap.set(menu.id, menu)
  })
  
  menuList.forEach(menu => {
    if (menu.parentId === 0) {
      rootMenus.push(menu)
    } else {
      const parent = menuMap.get(menu.parentId)
      if (parent) {
        parent.children.push(menu)
      }
    }
  })
  
  return rootMenus
}

// 转换菜单为 Vue Router 路由规则
function convertMenuToRoutes(menuTree) {
  const routes = []
  
  function recursion(menus) {
    const res = []
    menus.forEach(menu => {
      if (menu.menuType === 0 || menu.menuType === 1) {
        const route = {
          path: menu.path,
          name: `menu_${menu.id}`,
          meta: { title: menu.menuName },
          component: menu.menuType === 0 
            ? () => import('@/layout/Layout.vue') 
            : () => import(`@/views/${menu.component}.vue`)
        }
        
        if (menu.children && menu.children.length > 0) {
          route.children = recursion(menu.children)
        }
        res.push(route)
      }
    })
    return res
  }
  
  return recursion(menuTree)
}