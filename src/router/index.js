// src/router/index.js
import Vue from 'vue'
import Router from 'vue-router'
import Layout from '@/layout/Layout.vue'
import Login from '@/views/login/Login.vue'


Vue.use(Router)

// 404 组件定义
const NotFound = {
  render(h) {
    return h('div', { style: { textAlign: 'center', padding: '100px' } }, [
      h('h1', { style: { fontSize: '80px', color: '#f56c6c' } }, '404'),
      h('p', '页面不存在'),
      h('el-button', { on: { click: () => window.location.href = '/' } }, '返回首页')
    ])
  }
}

// 1. 静态路由 (Constant Routes)
// 不需要权限即可访问，或基础框架路由
export const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    hidden: true
  },
  {
    path: '/404',
    component: NotFound,
    hidden: true
  },
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard', // 默认跳转
    children: [] // 动态路由会后续加到这里或者作为顶层路由
  }
]

// 2. 创建路由实例
const router = new Router({
  mode: 'hash',
  base: '/',
  routes: constantRoutes, // 初始只加载静态路由
  scrollBehavior: () => ({ x: 0, y: 0 })
})

export default router
