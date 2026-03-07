// src/store/index.js
import Vue from 'vue'
import Vuex from 'vuex'
import { getToken, setToken, removeToken } from '@/utils/auth'
import { login } from '@/api/system/user'
// 确保你的 menu.js 里导出的是 getMenuList 或者 getMenuTree
import { getMenuList } from '@/api/system/menu' 

Vue.use(Vuex)

export default new Vuex.Store({
  state: {
    token: getToken() || '',
    userInfo: JSON.parse(localStorage.getItem('userInfo')) || {},
    menuList: [] 
  },
  mutations: {
    SET_TOKEN(state, token) {
      state.token = token
      setToken(token)
    },
    SET_USER_INFO(state, userInfo) {
      state.userInfo = userInfo
      localStorage.setItem('userInfo', JSON.stringify(userInfo))
    },
    SET_MENU_LIST(state, menuList) {
      state.menuList = menuList
    },
    LOGOUT(state) {
      state.token = ''
      state.userInfo = {}
      state.menuList = []
      removeToken()
      localStorage.removeItem('userInfo')
    }
  },
  actions: {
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
    // 获取菜单
    getMenuList({ commit }) {
      return new Promise((resolve, reject) => {
        getMenuList().then(res => {
          // 假设 res 就是菜单数组，如果是 {code:200, data: [...]} 则需要 res.data
          const menuData = res.data || res
          commit('SET_MENU_LIST', menuData)
          resolve(menuData)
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
