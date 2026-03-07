<template>
  <div v-if="item && !item.hidden">
    <!-- 有子节点且是目录 -->
    <el-submenu 
      v-if="item.children && item.children.length > 0 && item.menuType === 0" 
      :index="'/' + item.path"
    >
      <template slot="title">
        <i class="el-icon-menu"></i>
        <span>{{ item.menuName }}</span>
      </template>
      <sidebar-item
        v-for="child in item.children"
        :key="child.id"
        :item="child"
      />
    </el-submenu>

    <!-- 叶子节点 -->
    <el-menu-item 
      v-else-if="item.menuType === 1 && item.path" 
      :index="'/' + item.path"
    >
      <i class="el-icon-setting"></i>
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
      required: true,
      default: () => ({})
    }
  }
}
</script>
