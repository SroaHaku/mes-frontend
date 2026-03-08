import router from './router'
import store from './store'
import { getToken } from '@/utils/auth'
import NProgress from 'nprogress'
import 'nprogress/nprogress.css'

NProgress.configure({ showSpinner: false })

const whiteList = ['/login', '/auth-redirect', '/bind', '/register']

let isGeneratingRoutes = false

router.beforeEach(async (to, from, next) => {
  console.log('[Permission] 路由守卫触发:', {
    from: from.path,
    to: to.path,
    hasToken: !!getToken(),
    hasRoutes: store.getters.routes && store.getters.routes.length > 0
  })
  
  NProgress.start()
  document.title = to.meta.title || 'MES 系统'

  const hasToken = getToken()

  if (hasToken) {
    if (to.path === '/login') {
      next({ path: '/', replace: true })
      NProgress.done()
    } else {
      const hasRoutes = store.getters.routes && store.getters.routes.length > 0
      
      if (hasRoutes) {
        console.log('[Permission] 路由已生成，直接放行')
        next()
      } else if (isGeneratingRoutes) {
        setTimeout(() => {
          next({ ...to, replace: true })
        }, 100)
      } else {
        console.log('[Permission] 开始生成动态路由...')
        isGeneratingRoutes = true
        
        try {
          await store.dispatch('GenerateRoutes')
          isGeneratingRoutes = false
          
          console.log('[Permission] 路由生成完成，放行')
          next()
        } catch (error) {
          console.error('[Permission] 路由生成失败:', error)
          isGeneratingRoutes = false
          await store.dispatch('LogOut')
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

// ✅ 新增：捕获全局导航错误
router.onError((error) => {
  // 忽略导航取消错误
  if (error.message.includes('Navigation cancelled') || 
      error.message.includes('NavigationDuplicated')) {
    console.log('[Permission] 忽略导航取消错误')
    return
  }
  console.error('[Permission] 路由错误:', error)
})

router.afterEach(() => {
  console.log('[Permission] 导航完成:', router.currentRoute.path)
  NProgress.done()
})
