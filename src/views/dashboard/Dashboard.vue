<template>
  <div class="dashboard-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>MES系统首页</span>
      </div>
      <div class="text item">
        <h2>欢迎使用企业级MES系统</h2>
        <p>当前用户：{{ userInfo.realName || userInfo.username }}</p>
        <p>系统版本：v1.0.0</p>
      </div>
    </el-card>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'

export default {
  name: 'Dashboard',
  computed: {
    ...mapGetters(['userInfo'])
  }
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}
.box-card {
  height: 400px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
}
.text {
  font-size: 16px;
  color: #666;
  text-align: center;
}
.text h2 {
  color: #1989fa;
  margin-bottom: 20px;
}
</style>