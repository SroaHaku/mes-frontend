<template>
  <div>
    <el-submenu 
      v-if="menu.children && menu.children.length > 0 && menu.menuType === 0" 
      :index="menu.path || `menu_${menu.id}`"
    >
      <template slot="title">
        <i class="el-icon-menu"></i>
        <span>{{ menu.menuName }}</span>
      </template>
      <sidebar-item 
        v-for="child in menu.children" 
        :key="child.id" 
        :menu="child"
      ></sidebar-item>
    </el-submenu>
    
    <el-menu-item 
      v-else-if="menu.menuType === 1" 
      :index="getMenuPath(menu)"
    >
      <i class="el-icon-setting"></i>
      <span slot="title">{{ menu.menuName }}</span>
    </el-menu-item>
    
    <template v-else></template>
  </div>
</template>

<script>
export default {
  name: 'SidebarItem',
  props: {
    menu: {
      type: Object,
      required: true
    }
  },
  methods: {
    getMenuPath(menu) {
      if (menu.parentId !== 0) {
        const parentMenu = this.findParentMenu(menu)
        if (parentMenu && parentMenu.path) {
          return `${parentMenu.path}/${menu.path}`
        }
      }
      return menu.path
    },
    findParentMenu(menu) {
      const flatMenus = this.$store.getters['menu/flatMenuList']
      return flatMenus.find(item => item.id === menu.parentId)
    }
  }
}
</script>