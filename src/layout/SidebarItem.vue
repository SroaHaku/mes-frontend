<!-- src/layout/components/SidebarItem.vue -->
<template>
  <div v-if="!item.hidden">
    <!-- 有子菜单 -->
    <el-submenu v-if="item.children && item.children.length > 0" :index="resolvePath(item.path)">
      <template slot="title">
        <i v-if="item.icon" :class="item.icon"></i>
        <span>{{ item.menuName }}</span>
      </template>
      <sidebar-item
        v-for="child in item.children"
        :key="child.id"
        :item="child"
        :parent-path="resolvePath(item.path)"
      />
    </el-submenu>

    <!-- 无子菜单 -->
    <el-menu-item v-else :index="resolvePath(item.path)">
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
    },
    parentPath: {
      type: String,
      default: ''
    }
  },
  methods: {
    /**
     * Resolve the full path for a given path segment.
     * Properly concatenates parentPath (accumulated from ancestors) with the given path.
     * This ensures sidebar links match the actual nested Vue Router routes.
     *
     * Example: parentPath='/dashboard', path='user' → '/dashboard/user'
     */
    resolvePath(path) {
      if (!path) return this.parentPath || '/'
      if (path.startsWith('/')) return path
      const base = this.parentPath || ''
      return `${base}/${path}`
    }
  }
}
</script>
