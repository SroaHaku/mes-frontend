<!-- src/App.vue -->
<template>
  <div id="app">
    <router-view />
  </div>
</template>

<script>
export default {
  name: 'App',
  // 不要写 setup()
  // 不要 import { useStore } from 'vuex'
  data() {
    return {}
  },
  mounted() {
    // 如果需要初始化逻辑，放在这里
    // console.log('App mounted')
  }
}
</script>

<style>
/* 全局样式 */
</style>
