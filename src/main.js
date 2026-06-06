import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import './permission.js'

import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
Vue.use(ElementUI)

Vue.config.productionTip = false

// 全局错误处理
Vue.config.errorHandler = function (err, vm, info) {
  if (err.message && (
    err.message.includes('Navigation cancelled') || 
    err.message.includes('NavigationDuplicated') ||
    err.message.includes('Redirected')
  )) {
    return
  }
  console.error('[Global] 错误:', err, info)
}

const app = new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})

// ✅ 暴露到全局方便调试
window.app = app
