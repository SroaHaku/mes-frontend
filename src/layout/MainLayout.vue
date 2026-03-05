<template>
  <div :class="classObj" class="app-wrapper">
    <sidebar class="sidebar-container" />
    <div class="main-container">
      <header-bar />
      <app-main />
    </div>
  </div>
</template>

<script>
import { mapState } from 'vuex'
import Sidebar from '@/components/CommonSidebar'
import HeaderBar from '@/components/CommonHeader'
import AppMain from './AppMain'

export default {
  name: 'MainLayout',
  components: {
    Sidebar,
    HeaderBar,
    AppMain
  },
  computed: {
    ...mapState({
      sidebar: state => state.app.sidebar,
      device: state => state.app.device
    }),
    classObj() {
      return {
        hideSidebar: !this.sidebar.opened,
        openSidebar: this.sidebar.opened,
        withoutAnimation: this.sidebar.withoutAnimation,
        mobile: this.device === 'mobile'
      }
    }
  }
}
</script>

<style scoped>
.app-wrapper {
  position: relative;
  height: 100%;
  width: 100%;
  overflow: hidden;
}
.main-container {
  min-height: 100%;
  transition: margin-left 0.28s;
  margin-left: 210px;
}
.hideSidebar .main-container {
  margin-left: 54px;
}
.mobile .main-container {
  margin-left: 0;
}
</style>
