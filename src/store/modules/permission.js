// store/modules/permission.js（新增文件）
import { asyncRoutes, constantRoutes } from '@/router'

const state = {
  routes: [], // 所有路由（常量+异步）
  menuList: [] // 最终渲染的侧边栏菜单
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.routes = constantRoutes.concat(routes) // 合并常量路由和异步路由
  },
  SET_MENU_LIST: (state, menuList) => {
    state.menuList = menuList // 存储格式化后的菜单
  }
}

const actions = {
  // 1. 生成菜单（核心：从路由过滤并格式化）
  generateMenu({ commit }) {
    // 步骤1：过滤出需要在侧边栏显示的路由（hidden: false）
    const showRoutes = asyncRoutes.filter(route => !route.hidden)
    
    // 步骤2：格式化路由为菜单结构（关键：补全子路由的完整路径）
    const formatMenuList = showRoutes.map(route => {
      const menu = {
        title: route.meta.title,
        icon: route.meta.icon,
        path: route.path, // 一级菜单路径（已带斜杠，无需处理）
        children: [] // 子菜单数组
      }

      // 处理子菜单（若有）
      if (route.children && route.children.length > 0) {
        menu.children = route.children
          .filter(child => !child.hidden) // 过滤隐藏的子路由
          .map(child => ({
            title: child.meta.title,
            icon: child.meta.icon || menu.icon, // 子菜单无图标则继承父菜单
            path: `${route.path}/${child.path}` // 关键：拼接父路径+子路径，生成完整绝对路径
          }))
      }

      return menu
    })

    // 步骤3：存储菜单和路由
    commit('SET_MENU_LIST', formatMenuList)
    commit('SET_ROUTES', asyncRoutes)
    return formatMenuList // 返回菜单，供侧边栏使用
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}