import Vue from 'vue'
import Vuex from 'vuex'
import { login, logout } from '@/api/user'
import { getMenuList } from '@/api/menu'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { resetRouter } from '@/router'
import router from '@/router'

Vue.use(Vuex)// 处理后端菜单数据，转换为路由格式
function filterAsyncRoutes(routes, isChild = false) {
  const res = []

  routes.forEach(route => {
    // 过滤掉禁用的菜单
    if (route.status !== 1 || route.delFlag !== 0) {
      return
    }

    const tmp = { ...route }

    // 路径处理 - 对于子菜单，使用相对路径
    if (tmp.path) {
      if (!isChild && !tmp.path.startsWith('/')) {
        // 根菜单使用绝对路径
        tmp.path = `/${tmp.path}`
      }
      // 子菜单保持相对路径不变
    } else {
      tmp.path = isChild ? '' : '/'
    }
    
    // 如果没有设置path，但有component，可以从component中提取路径
    if (!tmp.path && tmp.component && typeof tmp.component === 'string') {
      // 从component中提取路径，去掉.vue后缀
      const componentPath = tmp.component.replace('.vue', '')
      tmp.path = isChild ? componentPath : `/${componentPath}`
    }

    // 处理当前节点的组件
    if (tmp.component) {
      // 确保 component 是字符串类型，并且不为空
      if (typeof tmp.component === 'string' && tmp.component.trim() !== '') {
        // 确保组件路径格式正确
        const componentPath = tmp.component.trim()
        tmp.component = () => import(`@/views/${componentPath}.vue`)
      }
      // 如果 component 已经是函数类型，保持不变
    } else {
      tmp.component = () => import('@/layout/AppLayout.vue')
    }
    
    // 处理子菜单
    if (tmp.children && tmp.children.length > 0) {
      // 递归处理子菜单，作为子路由
      tmp.children = filterAsyncRoutes(tmp.children, true)
    }
    
    // 设置节点元信息
    tmp.meta = {
      title: tmp.menuName,
      perms: tmp.perms || ''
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

  // 递归对每个节点的子节点按sort升序排列，确保侧边栏菜单顺序与菜单管理一致
  const sortChildren = (nodes) => {
    nodes.sort((a, b) => (a.sort || 0) - (b.sort || 0))
    nodes.forEach(node => {
      if (node.children && node.children.length > 0) {
        sortChildren(node.children)
      }
    })
  }
  sortChildren(rootMenus)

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
        login({ username: username.trim(), password: password }).then(res => {
          const token = res.token

          if (!token) {
            reject(new Error('登录失败，未获取到 token'))
            return
          }

          setToken(token)
          commit('SET_TOKEN', token)

          if (res.user) {
            commit('SET_USER_INFO', res.user)
            commit('SET_NAME', res.user.realName || res.user.username)
          }

          resolve()
        }).catch(error => {
          reject(error)
        })
      })
    },

    // GenerateRoutes action
    GenerateRoutes({ commit }) {
      return new Promise((resolve, reject) => {
        getMenuList().then(response => {
          const data = response.data || response

          if (!data || !Array.isArray(data)) {
            reject(new Error('菜单数据格式错误'))
            return
          }

          const menuTree = buildMenus(data)
          const dynamicRoutes = filterAsyncRoutes(menuTree)

          // 为根菜单创建路由配置，使用 AppLayout 作为父组件
          const layoutRoutes = dynamicRoutes.map(route => {
            // 保存原始组件
            const originalComponent = route.component
            
            // 创建新的路由配置，使用 AppLayout 作为父组件
            const newRoute = {
              ...route,
              component: () => import('@/layout/AppLayout.vue'),
              children: [
                {
                  path: '',
                  component: originalComponent,
                  meta: route.meta
                }
              ]
            }
            
            // 处理子菜单
            if (route.children && route.children.length > 0) {
              newRoute.children = newRoute.children.concat(route.children.map(child => ({
                ...child,
                meta: child.meta
              })))
            }
            
            return newRoute
          })

          commit('SET_ROUTES', dynamicRoutes)
          commit('SET_MENUS', menuTree)

          router.addRoutes(layoutRoutes)
          router.addRoutes([{ path: '*', redirect: '/404', hidden: true }])

          resolve(dynamicRoutes)
        }).catch(error => {
          reject(error)
        })
      })
    },

    LogOut({ commit, state }) {
      return new Promise((resolve) => {
        // 先清除本地状态
        commit('RESET_STATE')
        removeToken()
        resetRouter()

        // 后端接口可选
        logout(state.token).catch(() => { })

        resolve()
      })
    },


  },
  getters: {
    token: state => state.token,
    name: state => state.name,
    avatar: state => state.avatar,
    routes: state => state.routes,
    menus: state => state.menus
  }
})
