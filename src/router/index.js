import Vue from 'vue'
import Router from 'vue-router'
import AppLayout from '@/layout/AppLayout.vue'

Vue.use(Router)

export const constantRoutes = [
  {
    path: '/login',
    component: () => import('@/views/login/AppLogin.vue'),
    hidden: true
  },
  {
    path: '/404',
    component: () => import('@/views/404.vue'),
    hidden: true
  },
  {
    path: '/',
    component: AppLayout,
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard.vue'),
        meta: { title: '首页' }
      }
    ]
  }
]

const router = new Router({
  mode: 'history',
  routes: constantRoutes
})

export function resetRouter() {
  const newRouter = new Router({
    mode: 'history',
    routes: constantRoutes
  })
  router.matcher = newRouter.matcher
}

export default router
