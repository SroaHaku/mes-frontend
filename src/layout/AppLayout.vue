<!-- src/layout/AppLayout.vue -->
<template>
  <div class="app-layout">
    <el-container>
      <el-aside width="200px">
        <el-menu
          :default-active="activeMenu"
          class="el-menu-vertical"
          background-color="#304156"
          text-color="#bfcbd9"
          active-text-color="#409EFF"
          router
        >
          <sidebar-item 
            v-for="menu in menus" 
            :key="menu.id" 
            :item="menu" 
          />
        </el-menu>
      </el-aside>
      <el-container>
        <el-header>
          <span>{{ name }}</span>
          <el-button type="text" @click="handleLogout">退出</el-button>
        </el-header>
        <el-main>
          <router-view />
        </el-main>
      </el-container>
    </el-container>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import SidebarItem from './SidebarItem.vue'

export default {
  name: 'AppLayout',
  components: {
    SidebarItem
  },
  computed: {
    ...mapState(['menus', 'name']),
    activeMenu() {
      return this.$route.path
    }
  },
  methods: {
    handleLogout() {
      this.$confirm('确认退出登录吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.$store.dispatch('LogOut').then(() => {
          this.$router.replace({ path: '/login' }).catch(() => {})
        }).catch(() => {
          this.$store.commit('RESET_STATE')
          this.$router.replace({ path: '/login' })
        })
      }).catch(() => {})
    }
  }
}
</script>

<style scoped>
.app-layout {
  height: 100vh;
}
/* 外层 el-container 撑满布局高度 */
.app-layout > .el-container {
  height: 100%;
}
.el-aside {
  background-color: #304156;
  height: 100%;
  overflow-y: auto;
}
/* 侧边栏菜单撑满 aside 高度 */
.el-aside .el-menu {
  height: 100%;
  border-right: none;
}
.el-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: #fff;
  border-bottom: 1px solid #e6e6e6;
}
</style>
