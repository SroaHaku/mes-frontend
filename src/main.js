import Vue from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import ElementUI from 'element-ui'
import 'element-ui/lib/theme-chalk/index.css'
import './permission'

Vue.use(ElementUI)
Vue.config.productionTip = false

// ===== 调试日志：确认main.js加载 =====
console.log('===== main.js 开始执行 =====')

// 关键：导入permission.js，激活路由守卫（必须确保路径正确）
import './permission.js'
console.log('===== permission.js 已导入 =====')

new Vue({
  router,
  store,
  render: h => h(App)
}).$mount('#app')

console.log('===== Vue实例已挂载 =====')