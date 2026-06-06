// src/store/modules/permission.js
import { getMenuList } from '@/api/menu' // 修改为你实际的 API 路径
import { listToTree, generateRoutes } from '@/utils/routerHelper'
import router, { constantRoutes } from '@/router'

const state = {
  routes: [],
  menus: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.routes = routes
  },
  SET_MENUS: (state, menus) => {
    state.menus = menus
  },
  RESET_STATE: (state) => {
    state.routes = []
    state.menus = []
  }
}

const actions = {
  generateRoutes({ commit }) {
    return new Promise((resolve, reject) => {
      getMenuList().then(res => {
        // 假设你的接口返回结构是 { code: 200, data: [...] }
        if (res.code === 200) {
          const menuData = res.data
          // 过滤有效菜单
          const validMenus = menuData.filter(m => m.status === 1 && m.delFlag === 0)
          
          // 生成树形菜单（用于侧边栏）
          const menus = listToTree(validMenus, 0)
          commit('SET_MENUS', menus)
          
          // 生成路由配置
          const asyncRoutes = generateRoutes(menus)
          commit('SET_ROUTES', asyncRoutes)
          
          // 重置路由，避免重复添加
          const newRouter = new Router({
            mode: 'history',
            routes: constantRoutes
          })
          router.matcher = newRouter.matcher
          
          // 动态添加路由 (Vue Router 3 使用 addRoutes)
          // 注意：这里假设 router/index.js 中有一个 name 为 'Layout' 的主路由
          router.addRoutes(asyncRoutes) 
          
          resolve(asyncRoutes)
        } else {
          reject(new Error(res.message || '获取菜单失败'))
        }
      }).catch(error => {
        reject(error)
      })
    })
  },
  
  resetRouter({ commit }) {
    commit('RESET_STATE')
    // Vue Router 3 没有 removeRoute，通常刷新页面或重新登录即可重置
    // 如果需要强制重置，可以重新创建 router 实例，但比较复杂，一般不需要
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
