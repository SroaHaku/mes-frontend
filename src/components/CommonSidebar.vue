<template>
  <div :class="sidebarClass">
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <div class="sidebar-logo">
        <h1>MES 系统</h1>
      </div>
      <el-menu :default-active="activeMenu" :collapse="isCollapse" :background-color="'#001529'" :text-color="'#fff'"
        :active-text-color="'#409EFF'" mode="vertical">
        <!-- 父路由循环 -->
        <template v-for="route in routes">
          <!-- 有子菜单的父路由 -->
          <el-submenu v-if="route.children && route.children.length > 0" :index="route.path"
            :key="`submenu-${route.path}`">
            <template slot="title">
              <i :class="(route.meta && route.meta.icon) || 'el-icon-menu'"></i>
              <span>{{ (route.meta && route.meta.title) || '未命名菜单' }}</span>
            </template>
            <!-- 子菜单循环：传递父路由 route 作为第二个参数 -->
            <el-menu-item v-for="subMenu in route.children.filter(item => !item.hidden)" :key="`subitem-${subMenu.path}`" :index="subMenu.path"
              @click="handleMenuClick(subMenu, route)">
              <i :class="(subMenu.meta && subMenu.meta.icon) || ''"></i>
              <span>{{ (subMenu.meta && subMenu.meta.title) || '未命名子菜单' }}</span>
            </el-menu-item>
          </el-submenu>

          <!-- 无子菜单的路由 -->
          <el-menu-item v-else :index="route.path" :key="`menu-${route.path}`" @click="handleMenuClick(route)">
            <i :class="(route.meta && route.meta.icon) || 'el-icon-menu'"></i>
            <span>{{ (route.meta && route.meta.title) || '未命名菜单' }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-scrollbar>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import { asyncRoutes } from '@/router'

export default {
  name: 'CommonSidebar',
  computed: {
    ...mapState({
      sidebar: state => state.app.sidebar
    }),
    routes() {
      return asyncRoutes
        .filter(route => !route.hidden)
        .map(route => {
          // 给父路由补充默认 meta
          route.meta = route.meta || { title: '未命名菜单', icon: 'el-icon-menu' };
          // 给子路由补充默认 meta
          if (route.children && route.children.length > 0) {
            route.children = route.children.map(subMenu => {
              subMenu.meta = subMenu.meta || { title: '未命名子菜单', icon: '' };
              return subMenu;
            });
          }
          return route;
        });
    },
    isCollapse() {
      return !this.sidebar.opened
    },
    sidebarClass() {
      return [
        'sidebar',
        {
          'sidebar-collapse': !this.sidebar.opened
        }
      ]
    },
    activeMenu() {
      const route = this.$route
      const { meta, path } = route
      if (meta.activeMenu) {
        return meta.activeMenu
      }
      return path
    }
  },
  methods: {
    handleMenuClick(menu, parentRoute = null) { // 新增 parentRoute 参数，接收父路由
      // 基础校验：菜单或路径不存在则跳过
      if (!menu || !menu.path) {
        return;
      }

      // 关键：拼接完整路径（子菜单需加父路由前缀）
      let fullPath = menu.path;
      if (parentRoute && parentRoute.path) {
        // 父路由路径 + 子路由路径（处理父路由是否以 / 结尾的情况）
        fullPath = parentRoute.path.endsWith('/')
          ? `${parentRoute.path}${menu.path}`
          : `${parentRoute.path}/${menu.path}`;
      }

      // 统一格式对比（用拼接后的 fullPath 替代原 menu.path）
      const normalizedCurrent = this.$route.path.trim().toLowerCase();
      const normalizedTarget = fullPath.trim().toLowerCase();

      // 对比参数
      const currentQuery = JSON.stringify(this.$route.query || {});
      const targetQuery = JSON.stringify(menu.query || {});
      const isSameQuery = currentQuery === targetQuery;

      // 拦截重复导航
      if (normalizedCurrent === normalizedTarget && isSameQuery) {
        return;
      }

      // 执行导航（用 fullPath 作为目标路径）
      this.$router.push({
        path: fullPath,
        query: menu.query || {}
      }).catch(err => {
        // 忽略重复导航错误，其他错误打印警告
        if (!err.message.includes('Avoided redundant navigation') && !err.message.includes('Navigation cancelled')) {
          console.warn('导航异常:', err.message);
        }
      });
    }
  }
}
</script>

<style scoped>
.sidebar {
  width: 210px;
  height: 100vh;
  background-color: #001529;
  transition: width 0.28s;
  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  z-index: 1001;
  overflow: hidden;
}

.sidebar-collapse {
  width: 54px;
}

.sidebar-logo {
  height: 50px;
  line-height: 50px;
  text-align: center;
  background-color: #001529;
  border-bottom: 1px solid #1890ff;
}

.sidebar-logo h1 {
  color: #fff;
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.scrollbar-wrapper {
  height: calc(100% - 50px);
  overflow-x: hidden;
}

.el-menu {
  border-right: none;
  height: 100%;
}

.el-submenu__title,
.el-menu-item {
  height: 50px !important;
  line-height: 50px !important;
}
</style>
