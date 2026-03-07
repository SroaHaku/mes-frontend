// src/store/modules/permission.js
import { constantRoutes } from '@/router' // 引入静态路由
import { generateRoutes } from '@/utils/route-helper'
import { getMenuList } from '@/api/system/menu'
import { buildMenuTree } from '@/utils/menu-tree'
import router from '@/router'

const state = {
  routes: [], // 所有路由（静态 + 动态）
  addRoutes: [], // 动态添加的路由（用于登出时移除）
  menuList: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes
    state.routes = constantRoutes.concat(routes)
  },
  SET_MENU_LIST: (state, list) => {
    state.menuList = list
  },
  RESET_ROUTER: (state) => {
    state.routes = []
    state.addRoutes = []
    state.menuList = []
  }
}

const actions = {
  generateRoutes({ commit }, roles) {
    return new Promise((resolve, reject) => {
      getMenuList()
        .then(res => {
          const menuList = res.data || res
          const menuTree = buildMenuTree(menuList)
          
          commit('SET_MENU_LIST', menuTree)
          
          // 生成动态路由
          const accessRoutes = generateRoutes(menuTree)
          console.log('===== permission.js: 生成的动态路由 =', accessRoutes)
          commit('SET_ROUTES', accessRoutes)
          
          // 关键：在 Store 里添加路由，而不是在 permission.js 里
          // 这样逻辑更集中
          router.addRoutes(accessRoutes)
          // 添加全局 404，必须最后加
          router.addRoutes([{ path: '*', redirect: '/404', hidden: true }])
          
          resolve(accessRoutes)
        })
        .catch(error => {
          reject(error)
        })
    })
  },
  
  resetRouter({ commit }) {
    // Vue Router 3 没有 removeRoutes，通常通过创建新实例或重置状态处理
    // 简单做法：刷新页面或依赖 hasAddedRoutes 标志位不再添加
    // 严谨做法：这里仅重置 Store 状态，实际路由清除较复杂，通常建议登出后 location.reload()
    commit('RESET_ROUTER')
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
