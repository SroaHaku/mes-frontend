import Vue from 'vue'
import Vuex from 'vuex'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { login } from '@/api/system/user'
import { getMenuTree } from '@/api/system/menu'

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    token: getToken() || '', // 令牌
    userInfo: JSON.parse(localStorage.getItem('userInfo')) || {}, // 用户信息
    menuList: [] // 菜单列表
  },
  mutations: {
    // 设置令牌
    SET_TOKEN(state, token) {
      state.token = token
      setToken(token)
    },
    // 设置用户信息
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
    },
    // 设置菜单列表
    SET_MENU_LIST(state, menuList) {
      state.menuList = menuList
    },
    // 退出登录
    LOGOUT(state) {
      state.token = ''
      state.userInfo = {}
      state.menuList = []
      removeToken()
      localStorage.removeItem('userInfo')
    }
  },
  actions: {
    // 登录
    login({ commit }, loginForm) {
      return new Promise((resolve, reject) => {
        login(loginForm).then(res => {
          commit('SET_TOKEN', res.token)
          commit('SET_USER_INFO', res.user)
          resolve(res)
        }).catch(error => {
          reject(error)
        })
      })
    },
    // 获取菜单列表
    getMenuList({ commit, state }) {
      return new Promise((resolve, reject) => {
        getMenuTree(state.userInfo.id).then(res => {
          commit('SET_MENU_LIST', res)
          resolve(res)
        }).catch(error => {
          reject(error)
        })
      })
    }
  },
  getters: {
    token: state => state.token,
    userInfo: state => state.userInfo,
    menuList: state => state.menuList
  }
})