<!-- src/layout/components/SidebarItem.vue -->
<template>
  <div v-if="!item.hidden">
    <!-- 有子菜单 -->
    <el-submenu v-if="item.children && item.children.length > 0" :index="item.id + ''">
      <template slot="title">
        <i v-if="item.icon" :class="item.icon"></i>
        <span>{{ item.menuName }}</span>
      </template>
      <sidebar-item
        v-for="child in item.children"
        :key="child.id"
        :item="child"
      />
    </el-submenu>
    
    <!-- 无子菜单 -->
    <el-menu-item v-else :index="item.path">
      <i v-if="item.icon" :class="item.icon"></i>
      <span slot="title">{{ item.menuName }}</span>
    </el-menu-item>
  </div>
</template>

<script>
export default {
  name: 'SidebarItem',
  props: {
    item: {
      type: Object,
      required: true
    }
  }
}
</script>
