<template>
  <el-menu
    :default-active="activeMenu"
    background-color="#2e3b4e"
    text-color="#fff"
    active-text-color="#ffd04b"
    mode="vertical"
    router
    unique-opened
    style="border-right: none; height: 100vh; width: 200px;"
  >
    <sidebar-item
      v-for="menu in menuList"
      :key="menu.id"
      :item="menu"
    />
  </el-menu>
</template>

<script>
import SidebarItem from './SidebarItem.vue'

export default {
  name: 'AppSidebar',
  components: { SidebarItem },
  computed: {
    menuList() {
      return this.$store.getters.menuList || []
    },
    activeMenu() {
      return this.$route.path
    }
  }
}
</script>
