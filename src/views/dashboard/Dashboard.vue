<template>
  <div class="dashboard-container">
    <el-card>
      <div class="dashboard-title">欢迎使用MES系统</div>
      <el-row :gutter="20">
        <el-col :span="8">
          <div class="dashboard-stat">
            <span class="stat-value">100+</span>
            <span class="stat-name">用户总数</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="dashboard-stat">
            <span class="stat-value">50+</span>
            <span class="stat-name">菜单总数</span>
          </div>
        </el-col>
        <el-col :span="8">
          <div class="dashboard-stat">
            <span class="stat-value">10+</span>
            <span class="stat-name">角色总数</span>
          </div>
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
export default {
  name: 'AppDashboard' // 修复：组件名改为多单词
}
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
}

.dashboard-title {
  font-size: 18px;
  margin-bottom: 20px;
  color: #333;
}

.dashboard-stat {
  background-color: #f8f9fa;
  padding: 20px;
  border-radius: 4px;
  text-align: center;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #1989fa;
  display: block;
}

.stat-name {
  font-size: 14px;
  color: #666;
  margin-top: 10px;
}
</style>