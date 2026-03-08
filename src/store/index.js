import Vue from 'vue'
import Vuex from 'vuex'
import { login, logout } from '@/api/user'
import { getMenuList } from '@/api/menu'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { resetRouter } from '@/router'
import router from '@/router'

Vue.use(Vuex)// 处理后端菜单数据，转换为路由格式
function filterAsyncRoutes(routes, basePath = '') {
  const res = []

  routes.forEach(route => {
    // 过滤掉禁用的菜单
    if (route.status !== 1 || route.delFlag !== 0) {
      return
    }

    const tmp = { ...route }

    // 目录节点 (menuType=0) 且无 component 时，只处理子节点
    if (route.menuType === 0 && !route.component) {
      if (route.children && route.children.length > 0) {
        const childrenRoutes = filterAsyncRoutes(route.children, basePath)
        res.push(...childrenRoutes)
      }
      return
    }

    // 路径处理 - 确保路径以 / 开头
    if (!tmp.path) {
      tmp.path = '/'
    } else if (!tmp.path.startsWith('/')) {
      tmp.path = basePath ? `${basePath}/${tmp.path}` : `/${tmp.path}`
    }

    // 动态导入组件
    if (tmp.component) {
      tmp.component = () => import(`@/views/${tmp.component}`)
    } else {
      tmp.component = () => import('@/layout/AppLayout')
    }

    // 设置路由元信息
    tmp.meta = {
      title: tmp.menuName,
      perms: tmp.perms || ''
    }

    // 处理子菜单
    if (tmp.children && tmp.children.length > 0) {
      tmp.children = filterAsyncRoutes(tmp.children, tmp.path)
    } else {
      delete tmp.children
    }

    res.push(tmp)
  })

  return res
}

// 构建路由结构（把扁平的菜单数据转为树形结构）
function buildMenus(menuList) {
  const menuMap = {}
  const rootMenus = []

  menuList.forEach(menu => {
    menuMap[menu.id] = {
      ...menu,
      children: []
    }
  })

  menuList.forEach(menu => {
    if (menu.parentId === 0) {
      rootMenus.push(menuMap[menu.id])
    } else {
      if (menuMap[menu.parentId]) {
        menuMap[menu.parentId].children.push(menuMap[menu.id])
      }
    }
  })

  return rootMenus
}
// src/store/index.js

export default new Vuex.Store({
  state: {
    token: getToken(),
    name: '',
    avatar: '',
    routes: [],
    addRoutes: [],
    userInfo: {},
    menus: []
    // ❌ 删除：hasGeneratedRoutes (不需要了)
  },
  mutations: {
    SET_TOKEN: (state, token) => {
      state.token = token
    },
    SET_NAME: (state, name) => {
      state.name = name
    },
    SET_AVATAR: (state, avatar) => {
      state.avatar = avatar
    },
    SET_ROUTES: (state, routes) => {
      state.addRoutes = routes
      state.routes = routes
    },
    SET_USER_INFO: (state, info) => {
      state.userInfo = info
    },
    SET_MENUS: (state, menus) => {
      state.menus = menus
    },
    RESET_STATE: (state) => {
      state.token = ''
      state.name = ''
      state.avatar = ''
      state.routes = []
      state.addRoutes = []
      state.userInfo = {}
      state.menus = []
    }
  },
  actions: {
    // 登录
    Login({ commit }, userInfo) {
      const { username, password } = userInfo
      return new Promise((resolve, reject) => {
        login({ username: username.trim(), password: password }).then(response => {
          console.log('登录响应:', response)

          const token = response.token

          if (!token) {
            reject(new Error('登录失败，未获取到 token'))
            return
          }

          setToken(token)
          commit('SET_TOKEN', token)

          if (response.user) {
            commit('SET_USER_INFO', response.user)
            commit('SET_NAME', response.user.realName || response.user.username)
          }

          resolve()
        }).catch(error => {
          console.error('登录错误:', error)
          reject(error)
        })
      })
    },

    // GenerateRoutes action
    GenerateRoutes({ commit }) {
      return new Promise((resolve, reject) => {
        console.log('[Store] 开始获取菜单列表...')

        getMenuList().then(response => {
          console.log('[Store] 菜单原始数据:', response)

          const data = response.data || response

          if (!data || !Array.isArray(data)) {
            console.error('[Store] 菜单数据格式错误:', data)
            reject(new Error('菜单数据格式错误'))
            return
          }

          // 1. 构建树形菜单结构
          const menuTree = buildMenus(data)
          console.log('[Store] 树形菜单:', menuTree)

          // 2. 转换为路由格式
          const accessedRoutes = filterAsyncRoutes(menuTree)
          console.log('[Store] 生成的路由:', accessedRoutes.map(r => r.path))

          // 3. 提交到 Vuex
          commit('SET_ROUTES', accessedRoutes)
          commit('SET_MENUS', menuTree)
          console.log('[Store] Vuex 状态更新完成')

          // 4. 添加到路由
          router.addRoutes(accessedRoutes)
          console.log('[Store] 路由添加完成')

          // 5. 最后添加 404 路由
          router.addRoutes([{ path: '*', redirect: '/404', hidden: true }])

          console.log('[Store] 动态路由生成完成！')
          resolve(accessedRoutes)
        }).catch(error => {
          console.error('[Store] 生成路由错误:', error)
          reject(error)
        })
      })
    },


    // 退出登录
    LogOut({ commit }) {
      return new Promise((resolve, reject) => {
        logout().then(() => {
          commit('RESET_STATE')
          removeToken()
          resetRouter()
          resolve()
        }).catch(error => {
          reject(error)
        })
      })
    }
  },
  getters: {
    token: state => state.token,
    name: state => state.name,
    avatar: state => state.avatar,
    routes: state => state.routes,
    menus: state => state.menus
  }
})
