import { login, getCurrentUser, register, logout } from '@/api/user' // 新增导入logout方法
import { setToken, getToken, removeToken } from '@/utils/auth'

const state = {
  token: getToken(),
  userInfo: null,
  roles: [],
  permissions: [] // 新增：存储权限信息
}

const mutations = {
  SET_TOKEN: (state, token) => {
    state.token = token
  },
  SET_USER_INFO: (state, userInfo) => {
    state.userInfo = userInfo
  },
  SET_ROLES: (state, roles) => {
    state.roles = roles
  },
  SET_PERMISSIONS: (state, permissions) => { // 新增：添加缺失的mutation
    state.permissions = permissions
  }
}

const actions = {
  // 登录
  login({ commit }, userInfo) {
    const { username, password } = userInfo
    return new Promise((resolve, reject) => {
      login({ username: username.trim(), password: password })
        .then(response => {
          const { data } = response
          commit('SET_TOKEN', data.token)
          commit('SET_USER_INFO', data.user)
          setToken(data.token)
          resolve()
        })
        .catch(error => {
          const errMsg = error.response && error.response.data && error.response.data.message;
          reject(error)
        })
    })
  },

  // 获取用户信息
  getInfo({ commit, state }) {
    return new Promise((resolve, reject) => {
      if (!state.token) {
        const err = new Error('未登录，请先登录');
        reject(err);
        return;
      }

      getCurrentUser()
        .then(response => {
          const { data } = response
          if (!data) {
            const err = new Error('验证失败，用户信息为空');
            reject(err);
            return;
          }

          const { roles, permissions = [] } = data
          if (!roles || roles.length === 0) {
            const err = new Error('用户未分配任何角色，请联系管理员');
            reject(err);
            return;
          }

          commit('SET_USER_INFO', data)
          commit('SET_ROLES', roles)
          commit('SET_PERMISSIONS', permissions)
          resolve(data)
        })
        .catch(error => {
          // 用 && 逐层判断，避免 error.response 或 error.response.data 为 undefined 时报错
          const errMsg = error.response && error.response.data && error.response.data.message || '获取用户信息失败';
          reject(errMsg);
        })
    })
  },

  // 注册
  register({ commit }, userInfo) {
    return new Promise((resolve, reject) => {
      register(userInfo)
        .then(response => {
          resolve(response)
        })
        .catch(error => {
          reject(error)
        })
    })
  },

  // 登出 - 合并为一个方法，同时处理前后端
  logout({ commit, state }) {
    return new Promise((resolve, reject) => {
      // 调用后端登出接口
      logout()
        .then(() => {
          // 清除前端状态
          commit('SET_TOKEN', '')
          commit('SET_ROLES', [])
          commit('SET_PERMISSIONS', [])
          commit('SET_USER_INFO', null)
          removeToken()
          resolve()
        })
        .catch(error => {
          // 即使后端登出失败，也清除前端的token信息
          commit('SET_TOKEN', '')
          commit('SET_ROLES', [])
          commit('SET_PERMISSIONS', [])
          commit('SET_USER_INFO', null)
          removeToken()
          reject(error)
        })
    })
  },

  // 清除token
  resetToken({ commit }) {
    return new Promise(resolve => {
      commit('SET_TOKEN', '')
      commit('SET_ROLES', [])
      commit('SET_PERMISSIONS', []) // 新增：清除权限信息
      removeToken()
      resolve()
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
