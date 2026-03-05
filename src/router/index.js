const originalPush = Router.prototype.push
Router.prototype.push = function push(location) {
  return originalPush.call(this, location).catch(err => {
    // 仅拦截重复导航的错误，其他错误正常抛出
    if (err.message.includes('Avoided redundant navigation')) {
      return Promise.resolve(err)
    }
    return Promise.reject(err)
  })
}
import Vue from 'vue'
import Router from 'vue-router'
import Layout from '@/layout/MainLayout'
import { getToken } from '@/utils/auth'
import store from '@/store'
import { mapGetters, mapMutations } from 'vuex';

Vue.use(Router)

// 不需要登录的路由
export const constantRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/Login'),
    hidden: true, // 控制是否在侧边栏显示（true=隐藏）
    meta: { title: '登录页' } // 补充页面标题
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/Register'),
    hidden: true,
    meta: { title: '注册页' }
  },
  {
    path: '/404',
    component: () => import('@/views/errorPage/404'),
    hidden: true,
    meta: { title: '404页面' }
  }
]

export const asyncRoutes = [
  // 首页（Dashboard）- 父路由为/，子路由为dashboard
  {
    path: '/',
    component: Layout,
    redirect: '/dashboard', // 重定向到子路由，确保进入首页即加载Dashboard
    hidden: false, // 显示在侧边栏
    meta: { title: '仪表盘', icon: 'el-icon-s-home' }, // 菜单的标题和图标
    children: [
      {
        path: 'dashboard', // 子路由不带斜杠，最终路径=父路径+子路径=/dashboard
        name: 'Dashboard',
        component: () => import('@/views/dashboard/Dashboard'),
        hidden: false,
        meta: { title: '数据概览' } // 子菜单标题（父菜单已显示图标，子菜单可省略）
      }
    ]
  },
  // 用户管理 - 有子路由的父菜单
  {
    path: '/user', // 一级路由带根斜杠
    component: Layout,
    redirect: '/user/list',
    hidden: false,
    meta: { title: '用户管理', icon: 'el-icon-user' },
    children: [
      {
        path: 'list',
        name: 'UserList',
        component: () => import('@/views/user/UserList'),
        hidden: false,
        meta: { title: '用户列表' }
      },
      // 添加用户
      {
        path: 'addUser', // 最终路径=/user/addUser
        name: 'AddUser',
        component: () => import('@/views/user/addUser'),
        hidden: true,
        meta: { title: '新增用户', parentMenu: 'UserList' }
      },
      // 编辑用户
      {
        path: 'edit/:id',
        name: 'EditUser',
        component: () => import('@/views/user/editUser'),
        hidden: true,
        meta: { title: '编辑用户', parentMenu: 'UserList' }
      },
    ]
  },
  // 文件管理 - 无子路由的一级菜单（子路由path为空）
  {
    path: '/file',
    component: Layout,
    hidden: false,
    meta: { title: '文件管理', icon: 'el-icon-document' },
    children: [
      {
        path: 'upload', // 子路由path为空，最终路径=/file（匹配一级路由）
        name: 'FileUpload',
        component: () => import('@/views/file/FileUpload'),
        hidden: false,
        meta: { title: '文件上传' }
      }
    ]
  },
  // 报表
  {
    path: '/report',
    component: Layout,
    hidden: false,
    meta: { title: '报表管理', icon: 'el-icon-document' },
    children: [
      {
        path: 'list',
        name: 'ReportList',
        component: () => import('@/views/report/ReportList'),
        hidden: false,
        meta: { title: '数据报表管理' }
      },
      {
        path: 'equipmentReport',
        name: 'EquipmentReport',
        component: () => import('@/views/report/EquipmentReport'),
        hidden: false,
        meta: { title: '设备报表管理' }
      },
    ]
  },
  // 物料管理
  {
    path: '/material',
    component: Layout,
    hidden: false,
    meta: { title: '物料管理', icon: 'el-icon-document' },
    children: [
      {
        path: 'materialList',
        name: 'materialList',
        component: () => import('@/views/material/materialList'),
        hidden: false,
        meta: { title: '物料列表' }
      },
      {
        path: 'materialDetail',
        name: 'materialDetail',
        component: () => import('@/views/material/materialDetail'),
        hidden: true,
        meta: { title: '物料详情' }
      },
      {
        path: 'materialEdit',
        name: 'materialEdit',
        component: () => import('@/views/material/materialEdit'),
        hidden: true,
        meta: { title: '新增/编辑物料' }
      },
      {
        path: 'materialCategory',
        name: 'materialCategory',
        component: () => import('@/views/material/materialCategory'),
        hidden: false,
        meta: { title: '物料类型管理' }
      },
      {
        path: 'materialStockLog',
        name: 'materialStockLog',
        component: () => import('@/views/material/materialStockLog'),
        hidden: false,
        meta: { title: '库存变动记录' }
      },
      {
        path: 'materialStockAlert',
        name: 'materialStockAlert',
        component: () => import('@/views/material/materialStockAlert'),
        hidden: false,
        meta: { title: '库存预警' }
      },
      {
        path: 'materialImportResult',
        name: 'materialImportResult',
        component: () => import('@/views/material/materialImportResult'),
        hidden: true,
        meta: { title: '导入结果' }
      }
    ]
  },
  // 设备管理
  {
    path: '/equipment',
    component: Layout,
    hidden: false,
    meta: { title: '设备管理', icon: 'el-icon-document' },
    children: [
      {
        path: 'list',
        name: 'equipmentList',
        component: () => import('@/views/equipment/equipmentList'),
        hidden: false,
        meta: { title: '设备详情' }
      },
    ]
  },
  // 404路由 - 固定放在最后
  { path: '*', redirect: '/404', hidden: true, meta: { title: '页面不存在' } }
]

const createRouter = () => new Router({
  mode: 'history',
  scrollBehavior: () => ({ y: 0 }),
  routes: constantRoutes
})

const router = createRouter()

// 路由守卫
router.beforeEach(async (to, from, next) => {
  // 1. 打印 app 模块的 asyncRoutes 添加状态
  const { isAsyncRoutesAdded } = store.state.app;
  // 2. 打印 token 存在性（判断是否登录）
  const hasToken = getToken();
  if (hasToken) {
    if (to.path === '/login' || to.path === '/register') {
      next({ path: '/' })
    } else {
      // 3. 打印用户信息存在性
      const hasUserInfo = store.getters.userInfo && JSON.stringify(store.getters.userInfo) !== '{}';
      if (hasUserInfo) {
        if (!isAsyncRoutesAdded) {
          try {
            const menuList = await store.dispatch('permission/generateMenu');
            asyncRoutes.forEach((route, index) => {
              router.addRoute(route);
            });

            // 标记路由已添加
            store.commit('app/SET_ASYNC_ROUTES_ADDED', true);

            // 重定向到目标路由（确保路由生效）
            return next({ ...to, replace: true })
          } catch (error) {
            await store.dispatch('user/resetToken');
            next(`/login?redirect=${to.path}`);
            return;
          }
        } else {
          next();
        }
      } else {
        try {
          const userData = await store.dispatch('user/getInfo');
          await store.dispatch('permission/generateMenu');
          // 添加异步路由
          if (!isAsyncRoutesAdded) {
            asyncRoutes.forEach((route, index) => {
              router.addRoute(route);
            });
            store.commit('app/SET_ASYNC_ROUTES_ADDED', true);
          }

          // 重定向到目标路由
          next({ ...to, replace: true })
        } catch (error) {
          await store.dispatch('user/resetToken');
          next(`/login?redirect=${to.path}`);
        }
      }
    }
  } else {
    if (to.path === '/login' || to.path === '/register') {
      next();
    } else {
      next(`/login?redirect=${to.path}`);
    }
  }
});

// 重置路由
export function resetRouter() {
  const newRouter = createRouter()
  router.matcher = newRouter.matcher
}

export default router
