<!-- Sidebar.vue -->
<template>
  <el-menu :default-active="activeMenu">
    <sidebar-item 
      v-for="menu in permissionStore.menus" 
      :key="menu.id" 
      :item="menu" 
    />
  </el-menu>
</template>

<script setup>
import { usePermissionStore } from '@/store/permission'
import SidebarItem from './SidebarItem.vue'

const permissionStore = usePermissionStore()
// 获取菜单逻辑在 permission.js 守卫里已经执行了，这里直接取
</script>
