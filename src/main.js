import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import './permission.js'

import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
Vue.use(ElementUI)

Vue.config.productionTip = false

// ✅ 新增：全局错误处理
Vue.config.errorHandler = function (err, vm, info) {
  // 忽略导航取消错误
  if (err.message && err.message.includes('Navigation cancelled')) {
    console.log('[Global] 忽略导航取消错误')
    return
  }
  console.error('[Global] 错误:', err, info)
}

new Vue({
  el: '#app',
  router,
  store,
  render: h => h(App)
})
