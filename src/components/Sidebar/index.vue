<template>
  <el-menu
    :default-active="$route.path"
    class="el-menu-vertical-demo"
    background-color="#2e3b4e"
    text-color="#fff"
    active-text-color="#ffd04b"
    :router="true"
    unique-opened
  >
    <sidebar-item 
      v-for="menu in menuList" 
      :key="menu.id" 
      :menu="menu"
    ></sidebar-item>
  </el-menu>
</template>

<script>
import { mapGetters } from 'vuex'
import SidebarItem from './SidebarItem.vue'

export default {
  name: 'Sidebar',
  components: { SidebarItem },
  computed: {
    ...mapGetters('menu', ['menuList'])
  }
}
</script>

<style scoped>
.el-menu-vertical-demo {
  border-right: none;
  height: 100vh;
  width: 200px;
}
</style>