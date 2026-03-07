<template>
  <div style="display: flex; height: 100vh;">
    <Sidebar />
    <div style="flex: 1; padding: 20px; background-color: #f5f5f5; overflow-y: auto;">
      <router-view />
    </div>
  </div>
</template>

<script>
import Sidebar from './Sidebar.vue'

export default {
  name: 'Layout',
  components: { Sidebar }
}
</script>
