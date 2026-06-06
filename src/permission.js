import router from './router'
import store from './store'
import { getToken } from '@/utils/auth'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login', '/auth-redirect', '/bind', '/register']

router.beforeEach(async (to, from, next) => {
  NProgress.start()
  const token = getToken()
  console.log('路由守卫检查token:', token)
  const hasToken = token && token !== ''
  console.log('hasToken:', hasToken)

  if (hasToken) {
    if (to.path === '/login') {
      // 已登录用户访问登录页，重定向到首页
      next({ path: '/', replace: true })
      NProgress.done()
    } else {
      const hasRoutes = store.getters.routes && store.getters.routes.length > 0

      if (hasRoutes) {
        next()
      } else {
        // permission.js 中的生成路由部分
        try {
          await store.dispatch('GenerateRoutes')

          // 路由生成完成后，导航到用户原本想要访问的路径
          next({ ...to, replace: true })

        }
        catch (error) {
          console.error('路由生成错误:', error)
          // 不清除token，只重定向到登录页
          next(`/login?redirect=${to.path}`)
          NProgress.done()
        }
      }
    }
  } else {
    if (whiteList.indexOf(to.path) !== -1) {
      next()
    } else {
      next(`/login?redirect=${to.path}`)
      NProgress.done()
    }
  }
})

router.onError((error) => {
  if (error.message.includes('Navigation cancelled') ||
    error.message.includes('NavigationDuplicated') ||
    error.message.includes('Redirected')) {
    return
  }
})

router.afterEach((to, from) => {
  console.log('路由导航完成，from:', from.path, 'to:', to.path)
  NProgress.done()
})
