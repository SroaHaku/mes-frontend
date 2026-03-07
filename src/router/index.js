import Vue from 'vue'
import Router from 'vue-router'
import { getToken } from '@/utils/auth'

Vue.use(Router)

// 懒加载路由组件
const Login = () => import('@/views/login/Login')
const Layout = () => import('@/layout/Layout')
const Dashboard = () => import('@/views/dashboard/Dashboard')
const UserList = () => import('@/views/system/user/UserList')
const MenuList = () => import('@/views/system/menu/MenuList')

// 路由白名单（无需登录即可访问）
const whiteList = ['/login']

const router = new Router({
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: Login,
      hidden: true
    },
    {
      path: '/',
      component: Layout,
      redirect: '/dashboard',
      children: [
        {
          path: 'dashboard',
          name: 'Dashboard',
          component: Dashboard,
          meta: { title: '首页', icon: 'el-icon-s-home' }
        }
      ]
    },
    {
      path: '/system',
      component: Layout,
      meta: { title: '系统管理', icon: 'el-icon-setting' },
      children: [
        {
          path: 'user',
          name: 'UserList',
          component: UserList,
          meta: { title: '用户管理', icon: 'el-icon-user' }
        },
        {
          path: 'menu',
          name: 'MenuList',
          component: MenuList,
          meta: { title: '菜单管理', icon: 'el-icon-menu' }
        }
      ]
    },
    // 404页面
    {
      path: '*',
      redirect: '/dashboard',
      hidden: true
    }
  ]
})

// 路由守卫：验证登录状态
router.beforeEach((to, from, next) => {
  const hasToken = getToken()
  if (hasToken) {
    // 已登录，禁止跳回登录页
    if (to.path === '/login') {
      next({ path: '/' })
    } else {
      next()
    }
  } else {
    // 未登录，仅允许访问白名单
    if (whiteList.includes(to.path)) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router