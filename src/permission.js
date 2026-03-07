// src/permission.js
import router from './router'
import store from './store'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

// 白名单：不需要权限即可访问
const whiteList = ['/login', '/404', '/500'] 

// 标记是否已添加过动态路由，防止每次跳转都重复添加
let hasAddedRoutes = false

router.beforeEach(async (to, from, next) => {
  NProgress.start()

  // 1. 判断是否有 Token
  const hasToken = store.getters.token
  console.log('===== permission.js: hasToken =', hasToken)
  if (hasToken) {
    // 2. 已登录，但访问登录页 -> 跳首页
    if (to.path === '/login') {
      next({ path: '/' })
      NProgress.done()
      return
    }

    // 3. 判断是否已生成过动态路由
    if (hasAddedRoutes) {
      next()
      return
    }

    try {
      // 4. 获取用户信息并生成路由 (调用 Store Action)
      // 这里假设 store.dispatch('permission/generateRoutes') 内部会 addRoutes
      await store.dispatch('permission/generateRoutes')
      
      hasAddedRoutes = true
      
      // 5. 关键：添加路由后，必须重新触发一次导航
      // replace: true 防止历史记录堆积
      next({ ...to, replace: true })
      
    } catch (error) {
      // 6. 获取路由失败（如 Token 过期、接口报错）-> 清空 Token 跳登录
      console.error(error)
      await store.dispatch('user/resetToken') // 假设你有这个 action
      hasAddedRoutes = false
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  } else {
    // 7. 未登录
    if (whiteList.indexOf(to.path) !== -1) {
      // 在白名单，直接放行
      next()
    } else {
      // 不在白名单，强制跳登录
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  }
})

router.afterEach(() => {
  NProgress.done()
})
