import Vue from 'vue'
import Vuex from 'vuex'
import user from './modules/user'
import app from './modules/app'
import permission from './modules/permission'

Vue.use(Vuex)

const store = new Vuex.Store({
  modules: {
    user,
    app,
    permission,
  },
  // 新增：添加getters配置
  getters: {
    // 获取user模块中的token
    token: state => state.user.token,
    // 可以同时添加用户信息的getter（如果需要）
    userInfo: state => state.user.userInfo,
    // app模块的相关getter（如果需要）
    sidebar: state => state.app.sidebar
  }
})

export default store
    